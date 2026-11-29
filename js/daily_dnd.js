/**
 * daily_dnd.js - Pointer-event Drag & Drop + Keyboard M Rescheduling
 * Works on Month (.dg-cell[data-dg-date]) and Week (.dg-week-col[data-dg-date]) views.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};

  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const dndState = {
    bound: false,
    dragging: false,
    longPressTimer: null,
    startX: 0,
    startY: 0,
    pointerId: null,
    kind: null,
    id: null,
    fromDate: null,
    label: '',
    sourceEl: null,
    ghostEl: null,
    hoverDate: null,
    kbMoving: false,
    kbTargetDate: null,
    lastUndo: null
  };

  function parseLocalDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    const dt = new Date(y, mo, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) return null;
    return dt;
  }

  function formatLocalDate(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(dateStr, delta) {
    const dt = parseLocalDate(dateStr) || new Date();
    return formatLocalDate(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + Number(delta || 0)));
  }

  function formatFriendlyDate(dateStr) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return dateStr;
    return `${WEEKDAY_SHORT[dt.getDay()]}, ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function clearDropHighlights() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#pane-daily .dg-drop-target').forEach(el => {
      el.classList.remove('dg-drop-target');
    });
  }

  function highlightDateTarget(dateStr) {
    clearDropHighlights();
    if (!dateStr || typeof document === 'undefined') return;
    const target = document.querySelector(`#pane-daily .dg-cell[data-dg-date="${dateStr}"], #pane-daily .dg-week-col[data-dg-date="${dateStr}"]`);
    if (target) target.classList.add('dg-drop-target');
  }

  function showDndToast(text, undoPayload) {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const span = document.createElement('span');
    span.textContent = text;
    toast.appendChild(span);

    if (undoPayload) {
      dndState.lastUndo = undoPayload;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dg-toast-undo';
      btn.setAttribute('data-dg-action', 'dnd-undo');
      btn.textContent = 'Undo';
      toast.appendChild(btn);
    }

    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 160);
    }, undoPayload ? 4200 : 2400);
  }

  function commitMove(kind, id, fromDate, toDate) {
    if (!kind || !id || !fromDate || !toDate || fromDate === toDate) return;

    if (kind === 'lecture' && typeof DailyGoals.moveItem === 'function') {
      const res = DailyGoals.moveItem(id, toDate);
      if (res) {
        showDndToast(`Moved to ${formatFriendlyDate(toDate)}`, {
          kind: 'lecture',
          id: id,
          fromDate: fromDate,
          toDate: toDate
        });
      }
      return;
    }

    if (kind === 'task' && typeof DailyGoals.rescheduleTaskOccurrence === 'function') {
      const res = DailyGoals.rescheduleTaskOccurrence(id, fromDate, toDate);
      if (res) {
        showDndToast(`Moved to ${formatFriendlyDate(toDate)}`, {
          kind: 'task',
          id: id,
          prevTask: res.prevTask,
          fromDate: fromDate,
          toDate: toDate
        });
      }
    }
  }

  function undoDndMove() {
    const info = dndState.lastUndo;
    if (!info) return;
    dndState.lastUndo = null;
    if (info.kind === 'lecture' && typeof DailyGoals.moveItem === 'function') {
      DailyGoals.moveItem(info.id, info.fromDate);
      showDndToast('Move undone.');
    } else if (info.kind === 'task' && info.prevTask && typeof DailyGoals.updateTask === 'function') {
      DailyGoals.updateTask(info.id, {
        startDate: info.prevTask.startDate,
        endDate: info.prevTask.endDate,
        overrides: info.prevTask.overrides || {}
      });
      showDndToast('Move undone.');
    }
  }

  function cleanupPointerDrag() {
    clearTimeout(dndState.longPressTimer);
    dndState.longPressTimer = null;
    if (dndState.ghostEl && dndState.ghostEl.parentNode) {
      dndState.ghostEl.parentNode.removeChild(dndState.ghostEl);
    }
    if (dndState.sourceEl) {
      dndState.sourceEl.classList.remove('dg-is-dragging');
    }
    clearDropHighlights();
    dndState.dragging = false;
    dndState.pointerId = null;
    dndState.kind = null;
    dndState.id = null;
    dndState.fromDate = null;
    dndState.sourceEl = null;
    dndState.ghostEl = null;
    dndState.hoverDate = null;
  }

  function startFloatingGhost(x, y) {
    if (dndState.dragging || !dndState.sourceEl) return;
    dndState.dragging = true;
    dndState.sourceEl.classList.add('dg-is-dragging');

    const ghost = document.createElement('div');
    ghost.className = 'dg-dnd-ghost';
    ghost.textContent = dndState.label || 'Moving item…';
    ghost.style.left = `${x + 12}px`;
    ghost.style.top = `${y + 12}px`;
    document.body.appendChild(ghost);
    dndState.ghostEl = ghost;
  }

  function autoScrollNearEdges(clientY) {
    const threshold = 56;
    if (clientY < threshold) {
      root.scrollBy(0, -10);
    } else if (clientY > root.innerHeight - threshold) {
      root.scrollBy(0, 10);
    }
  }

  function findDropDateAtPoint(x, y) {
    if (dndState.ghostEl) dndState.ghostEl.style.display = 'none';
    const el = document.elementFromPoint(x, y);
    if (dndState.ghostEl) dndState.ghostEl.style.display = '';
    const dropEl = el && el.closest ? el.closest('#pane-daily .dg-cell[data-dg-date], #pane-daily .dg-week-col[data-dg-date]') : null;
    return dropEl ? dropEl.getAttribute('data-dg-date') : null;
  }

  function cancelKeyboardMove() {
    dndState.kbMoving = false;
    dndState.kbTargetDate = null;
    dndState.kind = null;
    dndState.id = null;
    dndState.fromDate = null;
    clearDropHighlights();
  }

  function initDnd() {
    if (dndState.bound || typeof document === 'undefined') return;
    dndState.bound = true;

    document.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target && e.target.closest && e.target.closest('button, input, textarea, a')) return;

      const itemEl = e.target && e.target.closest ? e.target.closest('#pane-daily [data-dg-dnd-kind][data-dg-dnd-id]') : null;
      if (!itemEl) return;

      dndState.startX = e.clientX;
      dndState.startY = e.clientY;
      dndState.pointerId = e.pointerId;
      dndState.kind = itemEl.getAttribute('data-dg-dnd-kind');
      dndState.id = itemEl.getAttribute('data-dg-dnd-id');
      dndState.fromDate = itemEl.getAttribute('data-dg-date');
      dndState.label = (itemEl.textContent || '').trim().slice(0, 40);
      dndState.sourceEl = itemEl;

      if (e.pointerType === 'touch') {
        dndState.longPressTimer = setTimeout(() => {
          startFloatingGhost(dndState.startX, dndState.startY);
        }, 320);
      }
    });

    document.addEventListener('pointermove', (e) => {
      if (!dndState.sourceEl || e.pointerId !== dndState.pointerId) return;
      const dx = e.clientX - dndState.startX;
      const dy = e.clientY - dndState.startY;
      if (!dndState.dragging) {
        if (Math.hypot(dx, dy) > 7) {
          clearTimeout(dndState.longPressTimer);
          startFloatingGhost(e.clientX, e.clientY);
        } else {
          return;
        }
      }

      if (dndState.ghostEl) {
        dndState.ghostEl.style.left = `${e.clientX + 12}px`;
        dndState.ghostEl.style.top = `${e.clientY + 12}px`;
      }
      autoScrollNearEdges(e.clientY);
      const dropDate = findDropDateAtPoint(e.clientX, e.clientY);
      if (dropDate !== dndState.hoverDate) {
        dndState.hoverDate = dropDate;
        highlightDateTarget(dropDate);
      }
    });

    document.addEventListener('pointerup', (e) => {
      if (!dndState.sourceEl || e.pointerId !== dndState.pointerId) return;
      if (dndState.dragging && dndState.hoverDate && dndState.hoverDate !== dndState.fromDate) {
        commitMove(dndState.kind, dndState.id, dndState.fromDate, dndState.hoverDate);
      }
      cleanupPointerDrag();
    });

    document.addEventListener('pointercancel', cleanupPointerDrag);

    document.addEventListener('click', (e) => {
      const undoBtn = e.target && e.target.closest ? e.target.closest('[data-dg-action="dnd-undo"]') : null;
      if (undoBtn) {
        const toast = undoBtn.closest('.toast');
        if (toast) toast.remove();
        undoDndMove();
      }
    });

    // Keyboard M -> Arrow keys -> Enter to move focused item
    document.addEventListener('keydown', (e) => {
      const pane = document.getElementById('pane-daily');
      if (!pane || !pane.classList.contains('active')) return;

      if (dndState.kbMoving) {
        if (e.key === 'Escape') {
          e.preventDefault();
          cancelKeyboardMove();
          showDndToast('Move cancelled.');
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const { kind, id, fromDate, kbTargetDate } = dndState;
          cancelKeyboardMove();
          commitMove(kind, id, fromDate, kbTargetDate);
          return;
        }
        let delta = 0;
        if (e.key === 'ArrowRight') delta = 1;
        else if (e.key === 'ArrowLeft') delta = -1;
        else if (e.key === 'ArrowDown') delta = 7;
        else if (e.key === 'ArrowUp') delta = -7;
        if (delta !== 0) {
          e.preventDefault();
          dndState.kbTargetDate = addDays(dndState.kbTargetDate, delta);
          highlightDateTarget(dndState.kbTargetDate);
        }
        return;
      }

      if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const focusedItem = document.activeElement && document.activeElement.closest
          ? document.activeElement.closest('#pane-daily [data-dg-dnd-kind][data-dg-dnd-id]')
          : null;
        if (!focusedItem) return;
        e.preventDefault();
        dndState.kbMoving = true;
        dndState.kind = focusedItem.getAttribute('data-dg-dnd-kind');
        dndState.id = focusedItem.getAttribute('data-dg-dnd-id');
        dndState.fromDate = focusedItem.getAttribute('data-dg-date');
        dndState.kbTargetDate = dndState.fromDate;
        highlightDateTarget(dndState.kbTargetDate);
        showDndToast('Use arrow keys to choose day, Enter to move, Esc to cancel.');
      }
    });
  }

  Object.assign(DailyGoals, {
    initDnd
  });
})(typeof window !== 'undefined' ? window : globalThis);
