/**
 * daily_engine.js - Pure scheduling, rebalancing, day-view & stats calculations
 * No DOM access. Exposes pure engine helpers + _selfTest() on window.DailyGoals.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};
  let trackerStoreRef = null;

  function parseLocalDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
      return null;
    }
    return dt;
  }

  function formatLocalDate(dt) {
    if (!(dt instanceof Date) || isNaN(dt.getTime())) return '';
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addLocalDays(dateStr, deltaDays) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return '';
    dt.setDate(dt.getDate() + Number(deltaDays || 0));
    return formatLocalDate(dt);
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
      // Fallback to local clock
    }
    const d = new Date();
    if (d.getHours() < 6) d.setDate(d.getDate() - 1);
    return formatLocalDate(d);
  }

  function listStudyDays(start, end, skipWeekdays, skipDates) {
    const startDt = parseLocalDate(start);
    const endDt = parseLocalDate(end);
    if (!startDt || !endDt || startDt.getTime() > endDt.getTime()) {
      return [];
    }

    const skipList = (skipWeekdays === undefined || skipWeekdays === null)
      ? [0]
      : (Array.isArray(skipWeekdays) ? skipWeekdays : [0]);
    const skipSet = new Set(
      skipList.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6)
    );
    const skipDateSet = Array.isArray(skipDates) && skipDates.length > 0
      ? new Set(skipDates.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))
      : null;

    const days = [];
    const cur = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate());
    const endMs = endDt.getTime();
    while (cur.getTime() <= endMs) {
      if (!skipSet.has(cur.getDay())) {
        const iso = formatLocalDate(cur);
        if (!skipDateSet || !skipDateSet.has(iso)) {
          days.push(iso);
        }
      }
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  }

  function buildDayWeights(studyDays, lighterWeekends, paceMode) {
    if (!Array.isArray(studyDays) || studyDays.length === 0) {
      return null;
    }
    if (paceMode === 'frontload') {
      const k = studyDays.length;
      if (k <= 1) return [1];
      return studyDays.map((_, idx) => {
        const t = idx / (k - 1);
        return Number((1.5 - 0.9 * t).toFixed(2));
      });
    }
    const useLighter = paceMode === 'lighter-weekends' || (paceMode !== 'even' && lighterWeekends);
    if (!useLighter) {
      return null;
    }
    return studyDays.map(dateStr => {
      const dt = parseLocalDate(dateStr);
      const day = dt ? dt.getDay() : -1;
      return (day === 6 || day === 0) ? 0.5 : 1;
    });
  }

  function getLectureDurationSecs(lec) {
    if (!lec || typeof lec !== 'object') return 0;
    const obj = (lec.item && typeof lec.item === 'object') ? lec.item : lec;
    const rawSecs = Number(obj.durationSecs || obj.duration_in_secs || 0);
    if (Number.isFinite(rawSecs) && rawSecs > 0) return rawSecs;
    const mins = Number(obj.minutes || 0);
    if (Number.isFinite(mins) && mins > 0) return Math.round(mins * 60);
    return 0;
  }

  function stripSplitSuffix(title) {
    return String(title || '').replace(/\s*—\s*\d+h?(?:\s*\d+m)?\s*duration(?:\s*\(cont\.\))?$/i, '').trim();
  }

  function applySplitMetadata(baseTitle) {
    return stripSplitSuffix(baseTitle);
  }

  function distributeLectures(lectures, studyDays, weights, opts) {
    if (!Array.isArray(lectures) || lectures.length === 0) return [];
    if (!Array.isArray(studyDays) || studyDays.length === 0) return [];

    const distBy = (opts && opts.by === 'lectures') ? 'lectures' : 'hours';
    const n = lectures.length;
    const k = studyDays.length;
    const result = [];

    const hasWeights = Array.isArray(weights) && weights.length === k;
    let wArr = null;
    let cumW = null;
    let totalW = k;
    if (hasWeights) {
      wArr = weights.map(w => {
        const num = Number(w);
        return Number.isFinite(num) && num > 0 ? num : 1;
      });
      cumW = [];
      let acc = 0;
      for (let d = 0; d < k; d++) {
        acc += wArr[d];
        cumW.push(acc);
      }
      totalW = acc > 0 ? acc : k;
    }

    if (n < k) {
      if (!hasWeights) {
        for (let i = 0; i < n; i++) {
          const dayIdx = Math.floor((i * k) / n);
          result.push({
            date: studyDays[dayIdx],
            lecture: lectures[i]
          });
        }
        return result;
      }
      let dPtr = 0;
      for (let i = 0; i < n; i++) {
        const targetW = ((i + 0.5) / n) * totalW;
        while (dPtr < k - 1 && cumW[dPtr] < targetW) {
          dPtr++;
        }
        const remLecs = n - i - 1;
        const maxIdx = k - 1 - remLecs;
        const chosenIdx = Math.min(dPtr, maxIdx);
        result.push({
          date: studyDays[chosenIdx],
          lecture: lectures[i]
        });
        dPtr = Math.max(dPtr, chosenIdx + 1);
      }
      return result;
    }

    // Divide sequentially by lecture hours/duration when duration data is available and mode is 'hours'
    let totalSecs = 0;
    if (distBy !== 'lectures') {
      for (let i = 0; i < n; i++) {
        const secs = getLectureDurationSecs(lectures[i]);
        if (secs > 0) totalSecs += secs;
      }
    }

    if (distBy !== 'lectures' && totalSecs > 0) {
      let cursor = 0;
      let remLecSecs = getLectureDurationSecs(lectures[0]) || 60;
      let offsetSecs = 0;
      let splitPart = 0;
      let cumSecs = 0;

      for (let d = 0; d < k - 1 && cursor < n; d++) {
        const frac = hasWeights ? (cumW[d] / totalW) : ((d + 1) / k);
        const idealCum = frac * totalSecs;
        let needSecs = idealCum - cumSecs;
        let dayCount = 0;

        while (cursor < n && needSecs > 0) {
          const lec = lectures[cursor];
          const fullDur = getLectureDurationSecs(lec) || 60;

          if (remLecSecs <= needSecs + 300 || (dayCount > 0 && needSecs < 600)) {
            if (dayCount > 0 && needSecs < 600) break;
            const isCont = splitPart > 0;
            const partNum = isCont ? splitPart + 1 : 0;
            result.push({
              date: studyDays[d],
              lecture: lec,
              sliceSecs: isCont ? remLecSecs : null,
              sliceStartSecs: isCont ? offsetSecs : 0,
              sliceEndSecs: fullDur,
              fullSecs: fullDur,
              isSplit: isCont,
              splitPart: partNum
            });
            cumSecs += remLecSecs;
            needSecs -= remLecSecs;
            cursor++;
            dayCount++;
            if (cursor < n) {
              remLecSecs = getLectureDurationSecs(lectures[cursor]) || 60;
              offsetSecs = 0;
              splitPart = 0;
            }
          } else {
            const takeSecs = Math.max(600, Math.round(needSecs / 60) * 60);
            if (remLecSecs - takeSecs < 300) {
              const isCont = splitPart > 0;
              const partNum = isCont ? splitPart + 1 : 0;
              result.push({
                date: studyDays[d],
                lecture: lec,
                sliceSecs: isCont ? remLecSecs : null,
                sliceStartSecs: isCont ? offsetSecs : 0,
                sliceEndSecs: fullDur,
                fullSecs: fullDur,
                isSplit: isCont,
                splitPart: partNum
              });
              cumSecs += remLecSecs;
              needSecs -= remLecSecs;
              cursor++;
              dayCount++;
              if (cursor < n) {
                remLecSecs = getLectureDurationSecs(lectures[cursor]) || 60;
                offsetSecs = 0;
                splitPart = 0;
              }
            } else {
              splitPart = splitPart > 0 ? splitPart + 1 : 1;
              const sliceEnd = Math.min(fullDur, offsetSecs + takeSecs);
              result.push({
                date: studyDays[d],
                lecture: lec,
                sliceSecs: takeSecs,
                sliceStartSecs: offsetSecs,
                sliceEndSecs: sliceEnd,
                fullSecs: fullDur,
                isSplit: true,
                splitPart: splitPart
              });
              offsetSecs = sliceEnd;
              remLecSecs -= takeSecs;
              cumSecs += takeSecs;
              needSecs = 0;
              dayCount++;
            }
          }
        }
      }
      while (cursor < n) {
        const lec = lectures[cursor];
        const fullDur = getLectureDurationSecs(lec) || 60;
        const isCont = splitPart > 0;
        result.push({
          date: studyDays[k - 1],
          lecture: lec,
          sliceSecs: isCont ? remLecSecs : null,
          sliceStartSecs: isCont ? offsetSecs : 0,
          sliceEndSecs: fullDur,
          fullSecs: fullDur,
          isSplit: isCont,
          splitPart: isCont ? splitPart + 1 : 0
        });
        cursor++;
        if (cursor < n) {
          remLecSecs = getLectureDurationSecs(lectures[cursor]) || 60;
          offsetSecs = 0;
          splitPart = 0;
        }
      }
      return result;
    }

    if (hasWeights) {
      let cursor = 0;
      for (let d = 0; d < k - 1; d++) {
        const remDays = k - d;
        const idealCount = Math.round((cumW[d] / totalW) * n) - cursor;
        const maxAllowed = (n - cursor) - (remDays - 1);
        const count = Math.max(1, Math.min(maxAllowed, idealCount));
        const dayDate = studyDays[d];
        for (let c = 0; c < count; c++) {
          result.push({
            date: dayDate,
            lecture: lectures[cursor++]
          });
        }
      }
      while (cursor < n) {
        result.push({
          date: studyDays[k - 1],
          lecture: lectures[cursor++]
        });
      }
      return result;
    }

    const base = Math.floor(n / k);
    const rem = n % k;
    let cursor = 0;
    for (let d = 0; d < k; d++) {
      const count = base + (d < rem ? 1 : 0);
      const dayDate = studyDays[d];
      for (let c = 0; c < count; c++) {
        result.push({
          date: dayDate,
          lecture: lectures[cursor++]
        });
      }
    }

    return result;
  }

  function extractLectureNum(title) {
    if (typeof title !== 'string' || !title) return null;
    try {
      if (root.AppState && typeof root.AppState.extractLectureNumber === 'function') {
        const n = root.AppState.extractLectureNumber(title);
        if (Number.isFinite(n) && n > 0 && n < 9999) return n;
      }
    } catch (_) {
      // Fallback regex
    }
    const match = title.match(/lecture\s*(\d+)/i) || title.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : null;
  }

  function isSyllabusTitle(title) {
    if (typeof title !== 'string') return false;
    return /^syllabus(\s+(discussion|of\s+\w+))?$/i.test(title.trim());
  }

  function isTrackableLecture(video) {
    if (!video || typeof video !== 'object') return false;
    if (video.isSyllabus) return false;
    if (video.type && String(video.type).toLowerCase() !== 'video') return false;
    const title = String(video.title || '').trim();
    if (!title || isSyllabusTitle(title)) return false;
    if (/\.(pdf|docx?|pptx?|xlsx?|zip)$/i.test(title)) return false;
    return true;
  }

  function resolveSubjectData(subjectOrId) {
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
      // Ignore lookup failure
    }
    return null;
  }

  function collectSubjectLectures(subject) {
    if (!subject || typeof subject !== 'object') return [];
    const lectures = [];
    const seenIds = new Set();

    const videosArr = Array.isArray(subject.videos) ? subject.videos : [];
    const videoById = new Map();
    for (let i = 0; i < videosArr.length; i++) {
      const v = videosArr[i];
      if (v && v.id != null) {
        videoById.set(String(v.id), v);
      }
    }

    if (Array.isArray(subject.chapters) && subject.chapters.length > 0) {
      for (let c = 0; c < subject.chapters.length; c++) {
        const ch = subject.chapters[c];
        if (!ch || ch.isSyllabus) continue;
        const chName = String(ch.name || ch.originalName || '').trim();
        if (chName.toLowerCase().indexOf('syllabus') !== -1) continue;

        let chVideos = [];
        if (Array.isArray(ch.videos) && ch.videos.length > 0) {
          chVideos = ch.videos;
        } else if (Array.isArray(ch.lectures) && ch.lectures.length > 0) {
          chVideos = ch.lectures;
        } else if (Array.isArray(ch.video_ids) && ch.video_ids.length > 0) {
          for (let vi = 0; vi < ch.video_ids.length; vi++) {
            const vidObj = videoById.get(String(ch.video_ids[vi]));
            if (vidObj) chVideos.push(vidObj);
          }
        }

        for (let k = 0; k < chVideos.length; k++) {
          const v = chVideos[k];
          if (!isTrackableLecture(v)) continue;
          const lecId = v.id != null ? String(v.id) : `${chName}_${k}`;
          if (seenIds.has(lecId)) continue;
          seenIds.add(lecId);
          const rawDur = Number(v.duration_in_secs || v.durationSecs || 0);
          const durSecs = Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : 0;
          lectures.push({
            lectureId: lecId,
            title: String(v.title || ''),
            moduleName: String(v.chapterDisplayName || v.chapter || ch.name || ch.originalName || ''),
            parsedNum: extractLectureNum(v.title),
            durationSecs: durSecs,
            minutes: durSecs > 0 ? Math.max(1, Math.round(durSecs / 60)) : null
          });
        }
      }
    }

    // Fallback when subject only supplies a flat videos/lectures list
    if (lectures.length === 0) {
      const flat = videosArr.length > 0
        ? videosArr
        : (Array.isArray(subject.lectures) ? subject.lectures : []);
      for (let i = 0; i < flat.length; i++) {
        const v = flat[i];
        if (!isTrackableLecture(v)) continue;
        const chStr = String(v.chapterDisplayName || v.chapter || '').trim();
        if (chStr.toLowerCase().indexOf('syllabus') !== -1) continue;
        const lecId = v.id != null ? String(v.id) : `lec_${i}`;
        if (seenIds.has(lecId)) continue;
        seenIds.add(lecId);
        const rawDur = Number(v.duration_in_secs || v.durationSecs || 0);
        const durSecs = Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : 0;
        lectures.push({
          lectureId: lecId,
          title: String(v.title || ''),
          moduleName: chStr,
          parsedNum: extractLectureNum(v.title),
          durationSecs: durSecs,
          minutes: durSecs > 0 ? Math.max(1, Math.round(durSecs / 60)) : null
        });
      }
    }

    return lectures;
  }

  function buildPlanItems(subject, start, end, skipWeekdays, skipDates, weights) {
    const course = resolveSubjectData(subject);
    if (!course) return [];
    const studyDays = listStudyDays(start, end, skipWeekdays, skipDates);
    if (studyDays.length === 0) return [];

    const lectures = collectSubjectLectures(course);
    if (lectures.length === 0) return [];

    const subjectId = course.id != null ? String(course.id) : '';
    const assigned = distributeLectures(lectures, studyDays, weights);

    return assigned.map((pair, idx) => {
      const lec = pair.lecture;
      const lecNum = lec.parsedNum !== null ? lec.parsedNum : (idx + 1);
      const effSecs = (pair.isSplit && pair.sliceSecs) ? pair.sliceSecs : (lec.durationSecs || 0);
      const effMins = (pair.isSplit && pair.sliceSecs)
        ? Math.max(1, Math.round(pair.sliceSecs / 60))
        : (lec.minutes != null ? lec.minutes : null);
      return {
        id: `item_${subjectId || 'sub'}_${lec.lectureId}_${idx}`,
        planId: '',
        subjectId: subjectId,
        lectureId: lec.lectureId,
        lectureNumber: lecNum,
        title: stripSplitSuffix(lec.title),
        moduleName: lec.moduleName,
        durationSecs: effSecs,
        minutes: effMins,
        sliceStartSecs: pair.isSplit ? (pair.sliceStartSecs || 0) : 0,
        sliceEndSecs: pair.isSplit ? (pair.sliceEndSecs || effSecs) : effSecs,
        fullDurationSecs: pair.fullSecs || effSecs,
        splitPart: pair.isSplit ? (pair.splitPart || 1) : 0,
        date: pair.date,
        done: false,
        doneAt: null
      };
    });
  }

  function readCurrentState(stateOverride) {
    if (stateOverride && typeof stateOverride === 'object') {
      return stateOverride;
    }
    if (typeof DailyGoals.getAll === 'function') {
      return DailyGoals.getAll();
    }
    return { version: 1, plans: [], items: [], tasks: [] };
  }

  function rebalance(planId, fromDate, stateOverride, opts) {
    const idStr = String(planId || '');
    if (!idStr) return [];

    const state = readCurrentState(stateOverride);
    const plans = Array.isArray(state.plans) ? state.plans : [];
    const items = Array.isArray(state.items) ? state.items : [];

    const plan = plans.find(p => p && p.id === idStr);
    if (!plan) return [];

    const options = opts && typeof opts === 'object' ? opts : {};
    const planItems = items.filter(it => it && it.planId === idStr && !it.isShiftCopy);
    if (planItems.length === 0) return [];

    const baseFrom = parseLocalDate(fromDate) ? fromDate : getTodayISO();
    const effectiveStart = (plan.startDate && plan.startDate > baseFrom)
      ? plan.startDate
      : baseFrom;
    const targetEndDate = (options.endDate && parseLocalDate(options.endDate))
      ? options.endDate
      : plan.endDate;
    let skipWeekdays = Array.isArray(plan.skipWeekdays) ? plan.skipWeekdays.slice() : [];
    if (typeof options.includeSundays === 'boolean') {
      if (options.includeSundays) {
        skipWeekdays = skipWeekdays.filter(d => Number(d) !== 0);
      } else if (skipWeekdays.indexOf(0) === -1) {
        skipWeekdays.push(0);
      }
    }
    const remainingDays = listStudyDays(effectiveStart, targetEndDate, skipWeekdays, plan.skipDates);
    const weights = buildDayWeights(remainingDays, Boolean(plan.lighterWeekends), options.paceMode);

    const indexed = planItems.map((it, idx) => ({ item: it, idx: idx }));
    const doneWrapped = indexed.filter(x => Boolean(x.item.done));
    const undoneWrapped = indexed.filter(x => !x.item.done);

    // Enrich missing durations from catalog so rebalancing always balances by hours
    if (undoneWrapped.some(x => getLectureDurationSecs(x) === 0) && plan.subjectId) {
      const courseObj = resolveSubjectData(plan.subjectId);
      const cat = courseObj ? collectSubjectLectures(courseObj) : [];
      const durByLecId = new Map();
      cat.forEach(l => {
        if (l && l.lectureId && l.durationSecs > 0) durByLecId.set(String(l.lectureId), l.durationSecs);
      });
      undoneWrapped.forEach(x => {
        if (getLectureDurationSecs(x) === 0 && x.item && x.item.lectureId != null) {
          const secs = durByLecId.get(String(x.item.lectureId));
          if (secs > 0) x.durationSecs = secs;
        }
      });
    }

    const doneItems = doneWrapped.map(x => ({
      idx: x.idx,
      item: Object.assign({}, x.item)
    }));

    let reassignedWrapped;
    if (remainingDays.length === 0 || undoneWrapped.length === 0) {
      reassignedWrapped = undoneWrapped.map(x => ({
        idx: x.idx,
        item: Object.assign({}, x.item)
      }));
    } else {
      const distributed = distributeLectures(undoneWrapped, remainingDays, weights);
      reassignedWrapped = distributed.map((pair, dIdx) => {
        const baseItem = pair.lecture.item;
        const effSecs = (pair.isSplit && pair.sliceSecs) ? pair.sliceSecs : (baseItem.durationSecs || 0);
        const effMins = (pair.isSplit && pair.sliceSecs)
          ? Math.max(1, Math.round(pair.sliceSecs / 60))
          : (baseItem.minutes != null ? baseItem.minutes : null);
        const nextId = (pair.isSplit && pair.splitPart > 1)
          ? `${baseItem.id}_p${pair.splitPart}_${dIdx}`
          : baseItem.id;
        return {
          idx: pair.lecture.idx + (pair.splitPart ? pair.splitPart * 0.01 : 0),
          item: Object.assign({}, baseItem, {
            id: nextId,
            date: pair.date,
            title: stripSplitSuffix(baseItem.title),
            durationSecs: effSecs,
            minutes: effMins,
            sliceStartSecs: pair.isSplit ? (pair.sliceStartSecs || 0) : 0,
            sliceEndSecs: pair.isSplit ? (pair.sliceEndSecs || effSecs) : effSecs,
            fullDurationSecs: pair.fullSecs || effSecs,
            splitPart: pair.isSplit ? (pair.splitPart || 1) : 0
          })
        };
      });
    }

    // Preserve original relative lecture sequence while keeping done items completely untouched
    return doneItems
      .concat(reassignedWrapped)
      .sort((a, b) => a.idx - b.idx)
      .map(x => x.item);
  }

  function isTaskActiveOnDate(task, dateStr) {
    if (!task || typeof task !== 'object') return false;
    const dt = parseLocalDate(dateStr);
    if (!dt) return false;
    if (Array.isArray(task.skippedDates) && task.skippedDates.indexOf(dateStr) !== -1) {
      return false;
    }

    if (task.overrides && typeof task.overrides === 'object') {
      if (task.overrides[dateStr] && task.overrides[dateStr].movedTo) {
        return false;
      }
      const ovKeys = Object.keys(task.overrides);
      for (let i = 0; i < ovKeys.length; i++) {
        const ov = task.overrides[ovKeys[i]];
        if (ov && ov.movedTo === dateStr) return true;
      }
    }

    const startDate = task.startDate || '';
    const endDate = task.endDate || '';
    const repeat = task.repeat || 'once';

    if (repeat === 'once') {
      const targetDate = startDate || endDate;
      return Boolean(targetDate) && dateStr === targetDate;
    }

    if (startDate && dateStr < startDate) return false;
    if (endDate && dateStr > endDate) return false;
    if (task.skipSundays && dt.getDay() === 0) return false;

    if (repeat === 'weekdays') {
      const dow = dt.getDay();
      return dow >= 1 && dow <= 5;
    }

    return true; // 'daily'
  }

  function evaluateTaskOnDate(task, dateStr) {
    const pMap = task && task.progressByDate && typeof task.progressByDate === 'object'
      ? task.progressByDate
      : {};
    const rawVal = pMap[dateStr];
    const hasTarget = task.target !== null && task.target !== undefined && Number(task.target) > 0;

    if (hasTarget) {
      const targetNum = Number(task.target);
      const progressNum = Number(rawVal) || 0;
      const done = progressNum >= targetNum;
      return { progress: progressNum, target: targetNum, done: done };
    }

    const done = Boolean(rawVal);
    return { progress: done ? 1 : 0, target: null, done: done };
  }

  const _dayViewCache = new Map();
  const _statsCache = new Map();

  function invalidateCache() {
    _dayViewCache.clear();
    _statsCache.clear();
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('dailygoals:changed', invalidateCache);
  }

  function getDayView(date, stateOverride) {
    const dateStr = parseLocalDate(date) ? date : getTodayISO();
    if (!stateOverride && _dayViewCache.has(dateStr)) {
      return _dayViewCache.get(dateStr);
    }
    const state = readCurrentState(stateOverride);
    const items = Array.isArray(state.items) ? state.items : [];
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];

    const lectureItems = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it && it.date === dateStr) {
        lectureItems.push(Object.assign({}, it));
      }
    }

    const taskItems = [];
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      if (!isTaskActiveOnDate(t, dateStr)) continue;
      const ev = evaluateTaskOnDate(t, dateStr);
      taskItems.push(Object.assign({}, t, {
        taskId: t.id,
        date: dateStr,
        progress: ev.progress,
        target: ev.target,
        done: ev.done
      }));
    }

    const doneLectures = lectureItems.reduce((sum, it) => sum + (it.done ? 1 : 0), 0);
    const doneTasks = taskItems.reduce((sum, t) => sum + (t.done ? 1 : 0), 0);
    const assigned = lectureItems.length + taskItems.length;
    const done = doneLectures + doneTasks;
    const remaining = assigned - done;

    const out = {
      date: dateStr,
      lectureItems: lectureItems,
      taskItems: taskItems,
      assigned: assigned,
      done: done,
      remaining: remaining
    };
    if (!stateOverride) {
      _dayViewCache.set(dateStr, out);
    }
    return out;
  }

  function collectDateBounds(state, fallbackDate) {
    let minDate = '';
    let maxDate = '';

    function consider(d) {
      if (!parseLocalDate(d)) return;
      if (!minDate || d < minDate) minDate = d;
      if (!maxDate || d > maxDate) maxDate = d;
    }

    const plans = Array.isArray(state.plans) ? state.plans : [];
    const items = Array.isArray(state.items) ? state.items : [];
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];

    for (let i = 0; i < plans.length; i++) {
      consider(plans[i].startDate);
      consider(plans[i].endDate);
    }
    for (let i = 0; i < items.length; i++) {
      consider(items[i].date);
    }
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      consider(t.startDate);
      consider(t.endDate);
      if (t.progressByDate) {
        const keys = Object.keys(t.progressByDate);
        for (let k = 0; k < keys.length; k++) consider(keys[k]);
      }
    }

    consider(fallbackDate);
    return { minDate: minDate || fallbackDate, maxDate: maxDate || fallbackDate };
  }

  function getRangeWindow(range, todayStr, state) {
    const key = String(range || 'today').toLowerCase();
    const todayDt = parseLocalDate(todayStr) || new Date();

    if (key === 'week') {
      // Monday-start week matching existing AppState.getWeekProgress
      const dow = (todayDt.getDay() + 6) % 7; // 0=Mon .. 6=Sun
      const mon = new Date(todayDt.getFullYear(), todayDt.getMonth(), todayDt.getDate() - dow);
      const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
      return { start: formatLocalDate(mon), end: formatLocalDate(sun) };
    }

    if (key === 'month') {
      const first = new Date(todayDt.getFullYear(), todayDt.getMonth(), 1);
      const last = new Date(todayDt.getFullYear(), todayDt.getMonth() + 1, 0);
      return { start: formatLocalDate(first), end: formatLocalDate(last) };
    }

    if (key === 'overall') {
      const bounds = collectDateBounds(state, todayStr);
      return { start: bounds.minDate, end: bounds.maxDate };
    }

    return { start: todayStr, end: todayStr };
  }

  function countTaskOccurrencesInWindow(tasks, winStart, winEnd) {
    let assigned = 0;
    let done = 0;
    if (!Array.isArray(tasks) || tasks.length === 0 || winStart > winEnd) {
      return { assigned: 0, done: 0 };
    }

    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      if (!t) continue;

      if ((t.repeat || 'once') === 'once') {
        const d = t.startDate || t.endDate;
        if (d && parseLocalDate(d) && d >= winStart && d <= winEnd) {
          assigned++;
          if (evaluateTaskOnDate(t, d).done) done++;
        }
        continue;
      }

      const tStart = (t.startDate && parseLocalDate(t.startDate)) ? t.startDate : winStart;
      const tEnd = (t.endDate && parseLocalDate(t.endDate)) ? t.endDate : winEnd;
      const s = tStart > winStart ? tStart : winStart;
      const e = tEnd < winEnd ? tEnd : winEnd;
      if (s > e) continue;

      const cur = parseLocalDate(s);
      const endDt = parseLocalDate(e);
      if (!cur || !endDt) continue;

      const weekdaysOnly = t.repeat === 'weekdays';
      const skipSet = Array.isArray(t.skippedDates) && t.skippedDates.length > 0
        ? new Set(t.skippedDates)
        : null;
      while (cur.getTime() <= endDt.getTime()) {
        if (!weekdaysOnly || (cur.getDay() >= 1 && cur.getDay() <= 5)) {
          const curStr = formatLocalDate(cur);
          if (!skipSet || !skipSet.has(curStr)) {
            assigned++;
            if (evaluateTaskOnDate(t, curStr).done) done++;
          }
        }
        cur.setDate(cur.getDate() + 1);
      }
    }

    return { assigned: assigned, done: done };
  }

  function getStats(range, refDateOverride, stateOverride) {
    const todayStr = parseLocalDate(refDateOverride) ? refDateOverride : getTodayISO();
    const cacheKey = `${String(range || 'today')}:${todayStr}`;
    if (!stateOverride && _statsCache.has(cacheKey)) {
      return _statsCache.get(cacheKey);
    }
    const state = readCurrentState(stateOverride);
    const items = Array.isArray(state.items) ? state.items : [];
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];

    const win = getRangeWindow(range, todayStr, state);

    let assigned = 0;
    let done = 0;
    let overdueItems = 0;
    let minutesTotal = 0;
    let minutesDone = 0;
    let totalLecturesDone = 0;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it || !it.date) continue;
      if (it.done) totalLecturesDone++;
      const itMins = Number(it.minutes || 0) || (it.durationSecs ? Math.round(it.durationSecs / 60) : 0);
      if (it.date >= win.start && it.date <= win.end) {
        assigned++;
        if (itMins > 0) minutesTotal += itMins;
        if (it.done) {
          done++;
          if (itMins > 0) minutesDone += itMins;
        }
      }
      if (it.date < todayStr && !it.done && !it.isShiftCopy) {
        overdueItems++;
      }
    }

    // Also include task minutes in window
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      const tMins = Number(t && t.minutes ? t.minutes : 0);
      if (tMins <= 0) continue;
      const sDt = parseLocalDate(win.start);
      const eDt = parseLocalDate(win.end);
      if (sDt && eDt) {
        const cur = new Date(sDt.getFullYear(), sDt.getMonth(), sDt.getDate());
        let guard = 0;
        while (cur <= eDt && guard < 400) {
          const dStr = formatLocalDate(cur);
          if (isTaskActiveOnDate(t, dStr)) {
            minutesTotal += tMins;
            if (evaluateTaskOnDate(t, dStr).done) minutesDone += tMins;
          }
          cur.setDate(cur.getDate() + 1);
          guard++;
        }
      }
    }

    const taskWinCounts = countTaskOccurrencesInWindow(tasks, win.start, win.end);
    assigned += taskWinCounts.assigned;
    done += taskWinCounts.done;

    const bounds = collectDateBounds(state, todayStr);
    const yesterdayStr = addLocalDays(todayStr, -1);
    const pastTaskCounts = (bounds.minDate <= yesterdayStr)
      ? countTaskOccurrencesInWindow(tasks, bounds.minDate, yesterdayStr)
      : { assigned: 0, done: 0 };
    const overdue = overdueItems + (pastTaskCounts.assigned - pastTaskCounts.done);

    const remaining = Math.max(0, assigned - done);
    const percent = assigned > 0 ? Math.round((done / assigned) * 100) : 0;

    // Streak: consecutive past days (including today if complete) with assigned > 0 && remaining === 0
    let streak = 0;
    const todayView = getDayView(todayStr, state);
    let cursor = todayStr;
    if (todayView.assigned > 0 && todayView.remaining === 0) {
      streak = 1;
      cursor = yesterdayStr;
    } else {
      cursor = yesterdayStr;
    }

    let guard = 0;
    while (cursor >= bounds.minDate && guard < 3660) {
      const dayView = getDayView(cursor, state);
      if (dayView.assigned > 0 && dayView.remaining === 0) {
        streak++;
        cursor = addLocalDays(cursor, -1);
        guard++;
      } else {
        break;
      }
    }

    function computeDayMinutes(dv) {
      let mTotal = 0;
      let mDone = 0;
      (dv.lectureItems || []).forEach(it => {
        const m = Number(it.minutes || 0) || (it.durationSecs ? Math.round(it.durationSecs / 60) : 0);
        if (m > 0) {
          mTotal += m;
          if (it.done) mDone += m;
        }
      });
      (dv.taskItems || []).forEach(t => {
        const m = Number(t.minutes || 0);
        if (m > 0) {
          mTotal += m;
          if (t.done) mDone += m;
        }
      });
      return { mTotal, mDone };
    }

    // perfectDays inside selected range window
    let perfectDays = 0;
    const winStartDt = parseLocalDate(win.start);
    const winEndDt = parseLocalDate(win.end);
    if (winStartDt && winEndDt) {
      const spanDays = Math.round((winEndDt - winStartDt) / 86400000) + 1;
      const walkDays = Math.min(62, Math.max(0, spanDays));
      for (let i = 0; i < walkDays; i++) {
        const dStr = addLocalDays(win.start, i);
        const dv = getDayView(dStr, state);
        if (dv.assigned > 0 && dv.remaining === 0) perfectDays++;
      }
    }

    // byDay: last 14 days (-13..0) + next 7 days (+1..+7)
    const byDay = [];
    for (let offset = -13; offset <= 7; offset++) {
      const dStr = addLocalDays(todayStr, offset);
      const dv = getDayView(dStr, state);
      const mins = computeDayMinutes(dv);
      byDay.push({
        date: dStr,
        assigned: dv.assigned,
        done: dv.done,
        remaining: dv.remaining,
        minutesDone: mins.mDone,
        minutesTotal: mins.mTotal
      });
    }

    // heat: last 16 weeks (112 days ending todayStr)
    const heat = [];
    for (let i = 111; i >= 0; i--) {
      const dStr = addLocalDays(todayStr, -i);
      const dv = getDayView(dStr, state);
      const pct = dv.assigned > 0 ? Math.round((dv.done / dv.assigned) * 100) : 0;
      heat.push({ date: dStr, assigned: dv.assigned, done: dv.done, pct: pct });
    }

    // weeklyDone: last 8 weeks (7-day buckets ending todayStr)
    const weeklyDone = [];
    for (let w = 7; w >= 0; w--) {
      const wStart = addLocalDays(todayStr, -(w * 7 + 6));
      let wDone = 0;
      let wAssigned = 0;
      for (let d = 0; d < 7; d++) {
        const dv = getDayView(addLocalDays(wStart, d), state);
        wDone += dv.done;
        wAssigned += dv.assigned;
      }
      weeklyDone.push({ weekStart: wStart, done: wDone, assigned: wAssigned });
    }

    // planCurve: cumulative planned vs actual per plan (sampled up to 28 points)
    const planCurve = {};
    const plans = Array.isArray(state.plans) ? state.plans : [];
    for (let p = 0; p < plans.length; p++) {
      const plan = plans[p];
      if (!plan || !plan.id) continue;
      const pItems = items.filter(it => it && it.planId === plan.id && !it.isShiftCopy);
      const total = pItems.length;
      const sDt = parseLocalDate(plan.startDate);
      const eDt = parseLocalDate(plan.endDate);
      if (!sDt || !eDt || total === 0) {
        planCurve[plan.id] = { points: [], todayIdx: -1, total: total };
        continue;
      }
      const totalSpan = Math.max(1, Math.round((eDt - sDt) / 86400000) + 1);
      const plannedByDate = {};
      const actualByDate = {};
      for (let i = 0; i < pItems.length; i++) {
        const it = pItems[i];
        if (it.date) plannedByDate[it.date] = (plannedByDate[it.date] || 0) + 1;
        if (it.done) {
          const doneDay = (it.doneAt && String(it.doneAt).slice(0, 10)) || it.date || todayStr;
          actualByDate[doneDay] = (actualByDate[doneDay] || 0) + 1;
        }
      }

      const step = Math.max(1, Math.ceil(totalSpan / 28));
      const points = [];
      let cumPlan = 0;
      let cumActual = 0;
      let todayIdx = -1;
      for (let dIdx = 0; dIdx < totalSpan; dIdx++) {
        const dStr = addLocalDays(plan.startDate, dIdx);
        cumPlan += plannedByDate[dStr] || 0;
        if (dStr <= todayStr) cumActual += actualByDate[dStr] || 0;
        const isToday = dStr === todayStr;
        if (isToday) todayIdx = points.length;
        if (dIdx % step === 0 || dIdx === totalSpan - 1 || isToday) {
          points.push({
            date: dStr,
            dayNum: dIdx + 1,
            plannedCum: cumPlan,
            actualCum: dStr <= todayStr ? cumActual : null
          });
        }
      }
      planCurve[plan.id] = { points: points, todayIdx: todayIdx, total: total };
    }

    const out = {
      assigned: assigned,
      done: done,
      remaining: remaining,
      overdue: Math.max(0, overdue),
      percent: percent,
      streak: streak,
      minutesTotal: minutesTotal,
      minutesDone: minutesDone,
      byDay: byDay,
      weeklyDone: weeklyDone,
      heat: heat,
      planCurve: planCurve,
      perfectDays: perfectDays,
      totalLecturesDone: totalLecturesDone
    };
    if (!stateOverride) {
      _statsCache.set(cacheKey, out);
    }
    return out;
  }

  function isLectureDoneInTracker(subjectId, lectureId) {
    const lecIdStr = String(lectureId != null ? lectureId : '');
    if (!lecIdStr) return false;

    try {
      if (trackerStoreRef && typeof trackerStoreRef.isDone === 'function') {
        return Boolean(trackerStoreRef.isDone(lecIdStr));
      }
    } catch (_) {
      // Fallback to read-only storage inspect
    }

    try {
      if (root.localStorage && root.AppState) {
        const storageKey = typeof root.AppState.getScopedKey === 'function'
          ? root.AppState.getScopedKey(root.AppState.STORAGE_KEY)
          : root.AppState.STORAGE_KEY;
        const raw = root.localStorage.getItem(storageKey);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.completed_ids && parsed.completed_ids[lecIdStr]) {
          return true;
        }
        // Read-only fallback check against legacy completed_keys if present
        if (parsed && parsed.completed_keys && subjectId != null) {
          const course = resolveSubjectData(subjectId);
          if (course && Array.isArray(course.videos)) {
            const vid = course.videos.find(v => String(v.id) === lecIdStr);
            if (vid && course.name && vid.title) {
              const canonicalKey = `${course.name}:::${vid.title}`.trim().toLowerCase();
              if (parsed.completed_keys[canonicalKey]) return true;
            }
          }
        }
      }
    } catch (_) {
      return false;
    }

    return false;
  }

  function _setTrackerStoreRef(storeInstance) {
    trackerStoreRef = storeInstance || null;
  }

  function _selfTest() {
    const checks = [];
    function check(name, condition, detail) {
      checks.push({ name: name, passed: Boolean(condition), detail: detail || '' });
    }

    // 1. Dec 1 2026 -> Jan 31 2027 excluding Sundays
    // Dec 2026: 31 days - 4 Sundays (6,13,20,27) = 27
    // Jan 2027: 31 days - 5 Sundays (3,10,17,24,31) = 26 -> Total = 53
    const days = listStudyDays('2026-12-01', '2027-01-31', [0]);
    const hasSunday = days.some(d => parseLocalDate(d).getDay() === 0);
    check(
      'listStudyDays Dec 1 2026 -> Jan 31 2027 excl Sundays == 53',
      days.length === 53 && !hasSunday && days[0] === '2026-12-01' && days[days.length - 1] === '2027-01-30',
      `got length=${days.length}, first=${days[0]}, last=${days[days.length - 1]}`
    );

    // 2. 142 lectures across 53 days: no loss, no duplicates, base/rem split preserved
    const mock142 = [];
    for (let i = 1; i <= 142; i++) {
      mock142.push({ id: `lec_${i}`, lectureNumber: i, title: `Lecture ${i}` });
    }
    const dist142 = distributeLectures(mock142, days);
    const seen142 = new Set(dist142.map(x => x.lecture.id));
    const orderOk142 = dist142.every((x, idx) => x.lecture.id === `lec_${idx + 1}`);
    const countsByDay = {};
    dist142.forEach(x => { countsByDay[x.date] = (countsByDay[x.date] || 0) + 1; });
    const first36Have3 = days.slice(0, 36).every(d => countsByDay[d] === 3);
    const last17Have2 = days.slice(36).every(d => countsByDay[d] === 2);
    check(
      'distributeLectures 142 lectures -> 0 loss, 0 duplicates, even 3/2 split',
      dist142.length === 142 && seen142.size === 142 && orderOk142 && first36Have3 && last17Have2,
      `assigned=${dist142.length}, unique=${seen142.size}, orderOk=${orderOk142}, split36x3=${first36Have3}, split17x2=${last17Have2}`
    );

    // 2b. Edge case: fewer lectures than days uses floor(i*k/n) spread
    const distSparse = distributeLectures(['a', 'b', 'c'], ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-07', '2026-12-08']);
    check(
      'distributeLectures sparse 3 over 7 uses spread indices [0,2,4]',
      distSparse.length === 3 && distSparse[0].date === '2026-12-01' && distSparse[1].date === '2026-12-03' && distSparse[2].date === '2026-12-05',
      distSparse.map(x => x.date).join(',')
    );

    // 3. rebalance keeps done items fixed and redistributes undone items
    const mockState = {
      version: 1,
      plans: [{
        id: 'plan_test',
        subjectId: '5',
        subjectName: 'Discrete Maths',
        startDate: '2026-12-01',
        endDate: '2026-12-05',
        skipWeekdays: [0],
        createdAt: '2026-12-01T09:00:00+05:30'
      }],
      items: [
        { id: 'i1', planId: 'plan_test', subjectId: '5', lectureId: '1', lectureNumber: 1, title: 'L1', moduleName: 'M1', date: '2026-12-01', done: true, doneAt: '2026-12-01T18:00:00+05:30' },
        { id: 'i2', planId: 'plan_test', subjectId: '5', lectureId: '2', lectureNumber: 2, title: 'L2', moduleName: 'M1', date: '2026-12-01', done: true, doneAt: '2026-12-01T19:00:00+05:30' },
        { id: 'i3', planId: 'plan_test', subjectId: '5', lectureId: '3', lectureNumber: 3, title: 'L3', moduleName: 'M1', date: '2026-12-02', done: false, doneAt: null },
        { id: 'i4', planId: 'plan_test', subjectId: '5', lectureId: '4', lectureNumber: 4, title: 'L4', moduleName: 'M1', date: '2026-12-02', done: false, doneAt: null },
        { id: 'i5', planId: 'plan_test', subjectId: '5', lectureId: '5', lectureNumber: 5, title: 'L5', moduleName: 'M1', date: '2026-12-03', done: false, doneAt: null },
        { id: 'i6', planId: 'plan_test', subjectId: '5', lectureId: '6', lectureNumber: 6, title: 'L6', moduleName: 'M1', date: '2026-12-03', done: false, doneAt: null }
      ],
      tasks: []
    };
    const rebalanced = rebalance('plan_test', '2026-12-04', mockState);
    const i1 = rebalanced.find(x => x.id === 'i1');
    const i2 = rebalanced.find(x => x.id === 'i2');
    const undoneDates = rebalanced.filter(x => !x.done).map(x => x.date);
    const doneUntouched = i1 && i1.done && i1.date === '2026-12-01' && i1.doneAt === '2026-12-01T18:00:00+05:30'
      && i2 && i2.done && i2.date === '2026-12-01' && i2.doneAt === '2026-12-01T19:00:00+05:30';
    const undoneMoved = undoneDates.length === 4 && undoneDates.every(d => d === '2026-12-04' || d === '2026-12-05');
    check(
      'rebalance keeps done items fixed & redistributes undone items over remaining study days',
      rebalanced.length === 6 && doneUntouched && undoneMoved,
      `doneUntouched=${doneUntouched}, undoneDates=${undoneDates.join(',')}`
    );

    const passed = checks.every(c => c.passed);
    if (typeof console !== 'undefined') {
      const logFn = passed ? console.log : console.error;
      if (typeof logFn === 'function') {
        logFn(`[DailyGoals._selfTest] ${passed ? 'PASS' : 'FAIL'} (${checks.filter(c => c.passed).length}/${checks.length})`);
        checks.forEach(c => {
          console[c.passed ? 'log' : 'error'](`  ${c.passed ? 'PASS' : 'FAIL'}: ${c.name} (${c.detail})`);
        });
      }
    }
    return { passed: passed, checks: checks };
  }

  Object.assign(DailyGoals, {
    listStudyDays,
    buildDayWeights,
    distributeLectures,
    applySplitMetadata,
    buildPlanItems,
    rebalance,
    getDayView,
    getStats,
    invalidateCache,
    isLectureDoneInTracker,
    _setTrackerStoreRef,
    _selfTest
  });
})(typeof window !== 'undefined' ? window : globalThis);
