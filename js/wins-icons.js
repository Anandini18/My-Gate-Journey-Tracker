/* ==========================================================================
   wins-icons.js - 65+ Hand-Written Outlined SVG Icons (24x24, stroke 1.75)
   Every path uses pathLength="1" for CSS stroke-dashoffset draw animations.
   ========================================================================== */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    const mod = factory();
    root.WINS_ICONS = mod.ICONS;
    root.getWinIconSvg = mod.getWinIconSvg;
    root.getWinIconKey = mod.getWinIconKey;
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ICONS = {
    'play-circle': '<circle pathLength="1" cx="12" cy="12" r="9"/><polygon pathLength="1" points="10 8 16 12 10 16 10 8"/>',
    'film': '<rect pathLength="1" x="3" y="4" width="18" height="16" rx="2"/><line pathLength="1" x1="7" y1="4" x2="7" y2="20"/><line pathLength="1" x1="17" y1="4" x2="17" y2="20"/><line pathLength="1" x1="3" y1="12" x2="21" y2="12"/>',
    'clock': '<circle pathLength="1" cx="12" cy="12" r="9"/><polyline pathLength="1" points="12 7 12 12 15.5 14"/>',
    'hourglass': '<path pathLength="1" d="M6 3h12M6 21h12M8 3v4l4 5-4 5v4M16 3v4l-4 5 4 5v4"/>',
    'stopwatch': '<circle pathLength="1" cx="12" cy="13" r="8"/><path pathLength="1" d="M12 9v4l2.5 1.5M9.5 3h5M12 3v2"/>',
    'flame': '<path pathLength="1" d="M12 2.5c2.5 3 5 5.5 5 9.5a5 5 0 0 1-10 0c0-2 1-4 2-5.5 0 1.5 1 2.5 2 2.5-0.5-2.5 0-4.5 1-6.5z"/>',
    'bolt': '<polygon pathLength="1" points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/>',
    'calendar-check': '<rect pathLength="1" x="3" y="5" width="18" height="16" rx="2"/><line pathLength="1" x1="8" y1="3" x2="8" y2="7"/><line pathLength="1" x1="16" y1="3" x2="16" y2="7"/><line pathLength="1" x1="3" y1="10" x2="21" y2="10"/><polyline pathLength="1" points="9 15 11 17 15 13"/>',
    'calendar-star': '<rect pathLength="1" x="3" y="5" width="18" height="16" rx="2"/><line pathLength="1" x1="8" y1="3" x2="8" y2="7"/><line pathLength="1" x1="16" y1="3" x2="16" y2="7"/><polygon pathLength="1" points="12 12 13 14.2 15.4 14.5 13.6 16.1 14.1 18.5 12 17.3 9.9 18.5 10.4 16.1 8.6 14.5 11 14.2 12 12"/>',
    'brain': '<path pathLength="1" d="M9.5 4a3.5 3.5 0 0 0-3.5 3.5c0 .5.1 1 .3 1.4A3.5 3.5 0 0 0 5 12a3.5 3.5 0 0 0 1.5 2.9c-.2.5-.3 1-.3 1.6A3.5 3.5 0 0 0 9.7 20H12V4H9.5z"/><path pathLength="1" d="M14.5 4A3.5 3.5 0 0 1 18 7.5c0 .5-.1 1-.3 1.4A3.5 3.5 0 0 1 19 12a3.5 3.5 0 0 1-1.5 2.9c.2.5.3 1 .3 1.6A3.5 3.5 0 0 1 14.3 20H12V4h2.5z"/>',
    'book-open': '<path pathLength="1" d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2V5z"/><path pathLength="1" d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8V5z"/>',
    'bookmark': '<path pathLength="1" d="M6 3h12v18l-6-4-6 4V3z"/>',
    'layers': '<polygon pathLength="1" points="12 3 3 8 12 13 21 8 12 3"/><polyline pathLength="1" points="3 12.5 12 17.5 21 12.5"/><polyline pathLength="1" points="3 17 12 22 21 17"/>',
    'flag': '<path pathLength="1" d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
    'mountain-flag': '<path pathLength="1" d="M3 20L9.5 8l4 6 2.5-3.5L21 20H3z"/><path pathLength="1" d="M9.5 8V3h4l-1 2 1 2h-4"/>',
    'target': '<circle pathLength="1" cx="12" cy="12" r="9"/><circle pathLength="1" cx="12" cy="12" r="5"/><circle pathLength="1" cx="12" cy="12" r="1.5"/>',
    'bullseye': '<circle pathLength="1" cx="12" cy="12" r="8"/><circle pathLength="1" cx="12" cy="12" r="3"/><path pathLength="1" d="M19 5l-5.5 5.5M16 5h3v3"/>',
    'rocket': '<path pathLength="1" d="M12 2c4 3 5 7 4 12l-4 3-4-3C7 9 8 5 12 2z"/><path pathLength="1" d="M8 13l-3 3v3l3-2M16 13l3 3v3l-3-2M10 19l2 3 2-3"/>',
    'trophy': '<path pathLength="1" d="M7 4h10v6a5 5 0 0 1-10 0V4z"/><path pathLength="1" d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 15v5M8 20h8"/>',
    'medal': '<circle pathLength="1" cx="12" cy="14" r="6"/><path pathLength="1" d="M8.5 8.5L6 3h4l2 4 2-4h4l-2.5 5.5"/>',
    'crown': '<path pathLength="1" d="M3 18h18l-1.5-9-4.5 4-3-6-3 6-4.5-4L3 18z"/><line pathLength="1" x1="4" y1="21" x2="20" y2="21"/>',
    'shield': '<path pathLength="1" d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
    'star': '<polygon pathLength="1" points="12 3 14.8 8.8 21 9.7 16.5 14.1 17.6 20.3 12 17.4 6.4 20.3 7.5 14.1 3 9.7 9.2 8.8 12 3"/>',
    'sparkles': '<path pathLength="1" d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"/><path pathLength="1" d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>',
    'compass': '<circle pathLength="1" cx="12" cy="12" r="9"/><polygon pathLength="1" points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>',
    'map-pin': '<path pathLength="1" d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10z"/><circle pathLength="1" cx="12" cy="11" r="2"/>',
    'path': '<circle pathLength="1" cx="6" cy="18" r="2"/><circle pathLength="1" cx="18" cy="6" r="2"/><path pathLength="1" d="M6 16V11a3 3 0 0 1 3-3h6a3 3 0 0 0 3-3"/>',
    'ladder': '<line pathLength="1" x1="8" y1="3" x2="8" y2="21"/><line pathLength="1" x1="16" y1="3" x2="16" y2="21"/><line pathLength="1" x1="8" y1="7" x2="16" y2="7"/><line pathLength="1" x1="8" y1="12" x2="16" y2="12"/><line pathLength="1" x1="8" y1="17" x2="16" y2="17"/>',
    'chart-up': '<polyline pathLength="1" points="3 17 9 11 13 15 21 7"/><polyline pathLength="1" points="16 7 21 7 21 12"/>',
    'gauge': '<path pathLength="1" d="M4.5 17a9 9 0 1 1 15 0"/><line pathLength="1" x1="12" y1="14" x2="16" y2="9.5"/><circle pathLength="1" cx="12" cy="14" r="1.5"/>',
    'running-shoe': '<path pathLength="1" d="M3 16h16a2 2 0 0 0 2-2c0-1.5-2-2-4-2.5l-4-4-2.5 2-2.5-2.5L4 12v4z"/><line pathLength="1" x1="3" y1="19" x2="20" y2="19"/>',
    'lightbulb': '<path pathLength="1" d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.8c.7.6 1 1.3 1 2.2h5c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3z"/>',
    'pencil': '<path pathLength="1" d="M4 20h4L19 9l-4-4L4 16v4z"/><line pathLength="1" x1="13" y1="7" x2="17" y2="11"/>',
    'pen-line': '<path pathLength="1" d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    'notebook': '<rect pathLength="1" x="5" y="3" width="14" height="18" rx="2"/><line pathLength="1" x1="9" y1="3" x2="9" y2="21"/><line pathLength="1" x1="12" y1="8" x2="16" y2="8"/><line pathLength="1" x1="12" y1="12" x2="16" y2="12"/>',
    'checklist': '<polyline pathLength="1" points="4 7 5.5 8.5 8 6"/><line pathLength="1" x1="11" y1="7" x2="20" y2="7"/><polyline pathLength="1" points="4 12 5.5 13.5 8 11"/><line pathLength="1" x1="11" y1="12" x2="20" y2="12"/><polyline pathLength="1" points="4 17 5.5 18.5 8 16"/><line pathLength="1" x1="11" y1="17" x2="20" y2="17"/>',
    'repeat': '<polyline pathLength="1" points="17 2 21 6 17 10"/><path pathLength="1" d="M3 11V9a3 3 0 0 1 3-3h15"/><polyline pathLength="1" points="7 22 3 18 7 14"/><path pathLength="1" d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    'refresh': '<path pathLength="1" d="M20 11a8 8 0 1 0 2 5.3"/><polyline pathLength="1" points="20 4 20 11 13 11"/>',
    'sunrise': '<path pathLength="1" d="M17 18a5 5 0 0 0-10 0M3 18h18M12 9V3M5.6 11.6l-1.4-1.4M18.4 11.6l1.4-1.4"/>',
    'moon': '<path pathLength="1" d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    'coffee': '<path pathLength="1" d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path pathLength="1" d="M16 10h2a2 2 0 0 1 0 4h-2M7 4v2M11 4v2"/>',
    'dumbbell': '<line pathLength="1" x1="6" y1="12" x2="18" y2="12"/><rect pathLength="1" x="3" y="8" width="3" height="8" rx="1"/><rect pathLength="1" x="18" y="8" width="3" height="8" rx="1"/>',
    'graduation-cap': '<polygon pathLength="1" points="12 4 2 9 12 14 22 9 12 4"/><path pathLength="1" d="M6 11.5v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
    'owl': '<circle pathLength="1" cx="9" cy="10" r="2.5"/><circle pathLength="1" cx="15" cy="10" r="2.5"/><path pathLength="1" d="M5 8c0-3 3-5 7-5s7 2 7 5v6a7 7 0 0 1-14 0V8z"/><polyline pathLength="1" points="10.5 13.5 12 15 13.5 13.5"/>',
    'key': '<circle pathLength="1" cx="8" cy="15" r="4"/><path pathLength="1" d="M11 12l8-8M16 7l2 2M18.5 4.5l2 2"/>',
    'lock': '<rect pathLength="1" x="5" y="11" width="14" height="10" rx="2"/><path pathLength="1" d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    'unlock': '<rect pathLength="1" x="5" y="11" width="14" height="10" rx="2"/><path pathLength="1" d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
    'gem': '<polygon pathLength="1" points="6 4 18 4 22 10 12 21 2 10 6 4"/><line pathLength="1" x1="2" y1="10" x2="22" y2="10"/><polyline pathLength="1" points="9 4 7 10 12 21 17 10 15 4"/>',
    'infinity': '<path pathLength="1" d="M18.2 8.5a4 4 0 0 1 0 7c-2.5 0-4.7-3.5-6.2-3.5s-3.7 3.5-6.2 3.5a4 4 0 0 1 0-7c2.5 0 4.7 3.5 6.2 3.5s3.7-3.5 6.2-3.5z"/>',
    'heart-pulse': '<path pathLength="1" d="M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 6.5a4.5 4.5 0 0 1 8 3C20 15 12 20 12 20z"/><polyline pathLength="1" points="6 12 9 12 11 9 13 15 15 12 18 12"/>',
    'puzzle': '<path pathLength="1" d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4V8z"/>',
    'cpu': '<rect pathLength="1" x="6" y="6" width="12" height="12" rx="2"/><rect pathLength="1" x="9" y="9" width="6" height="6"/><path pathLength="1" d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    'database': '<ellipse pathLength="1" cx="12" cy="6" rx="7" ry="3"/><path pathLength="1" d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    'network': '<circle pathLength="1" cx="12" cy="5" r="2.5"/><circle pathLength="1" cx="5" cy="18" r="2.5"/><circle pathLength="1" cx="19" cy="18" r="2.5"/><line pathLength="1" x1="10.8" y1="7.2" x2="6.2" y2="15.8"/><line pathLength="1" x1="13.2" y1="7.2" x2="17.8" y2="15.8"/><line pathLength="1" x1="7.5" y1="18" x2="16.5" y2="18"/>',
    'terminal': '<rect pathLength="1" x="3" y="4" width="18" height="16" rx="2"/><polyline pathLength="1" points="7 9 11 12 7 15"/><line pathLength="1" x1="13" y1="15" x2="17" y2="15"/>',
    'binary': '<rect pathLength="1" x="5" y="4" width="5" height="7" rx="1"/><line pathLength="1" x1="16" y1="4" x2="16" y2="11"/><rect pathLength="1" x="14" y="13" width="5" height="7" rx="1"/><line pathLength="1" x1="7" y1="13" x2="7" y2="20"/>',
    'sigma': '<path pathLength="1" d="M18 5H6l6 7-6 7h12"/>',
    'function': '<path pathLength="1" d="M16 4c-2 0-3 1-3 3v10c0 2-1 3-3 3M8 11h8"/>',
    'award': '<circle pathLength="1" cx="12" cy="9" r="6"/><polyline pathLength="1" points="8.5 14 7 21 12 18.5 17 21 15.5 14"/>',
    'zap': '<path pathLength="1" d="M13 3L5 14h6l-1 7 9-11h-6l0-7z"/>',
    'check': '<polyline pathLength="1" points="4 12 9.5 17.5 20 6.5"/>',
    'trending-up': '<polyline pathLength="1" points="3 17 9 11 13 15 21 7"/><polyline pathLength="1" points="16 7 21 7 21 12"/>',
    'sun': '<circle pathLength="1" cx="12" cy="12" r="4"/><path pathLength="1" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    'seed': '<path pathLength="1" d="M12 20V11M12 11C12 6.5 16 4 20 4c0 4.5-3.5 7-8 7zM12 14C12 10.5 8.5 8 4 8c0 4 3 6 8 6z"/>',
    'logic-gate': '<path pathLength="1" d="M3 8h4M3 16h4M7 5h5a7 7 0 0 1 0 14H7V5zM19 12h3"/>',
    'braces': '<path pathLength="1" d="M9 4c-2 0-3 1-3 3v3c0 1-1 2-2 2 1 0 2 1 2 2v3c0 2 1 3 3 3M15 4c2 0 3 1 3 3v3c0 1 1 2 2 2-1 0-2 1-2 2v3c0 2-1 3-3 3"/>',
    'automaton': '<circle pathLength="1" cx="7" cy="12" r="3.5"/><circle pathLength="1" cx="17" cy="12" r="3.5"/><circle pathLength="1" cx="17" cy="12" r="1.5"/><path pathLength="1" d="M10.5 10.5c1.5-2 4.5-2 6 0"/>'
  };

  function getWinIconKey(win) {
    if (!win) return 'star';
    if (win.icon && ICONS[win.icon]) return win.icon;
    const cat = win.category || '';
    const tier = win.tier || 'common';
    if (cat === 'lectures') return tier === 'legendary' ? 'crown' : (tier === 'epic' ? 'rocket' : (tier === 'rare' ? 'film' : 'play-circle'));
    if (cat === 'hours') return tier === 'legendary' ? 'hourglass' : (tier === 'epic' ? 'stopwatch' : 'clock');
    if (cat === 'streaks') return tier === 'legendary' ? 'bolt' : 'flame';
    if (cat === 'active_days') return tier === 'legendary' ? 'calendar-star' : 'calendar-check';
    if (cat === 'subjects') return tier === 'legendary' ? 'crown' : 'brain';
    if (cat === 'chapters') return tier === 'legendary' ? 'layers' : 'book-open';
    if (cat === 'single_day') return tier === 'legendary' ? 'zap' : 'bolt';
    if (cat === 'weekly_monthly') return 'chart-up';
    if (cat === 'pace') return 'gauge';
    if (cat === 'revisions') return 'repeat';
    if (cat === 'mocks') return tier === 'legendary' ? 'trophy' : 'target';
    if (cat === 'aptitude') return 'sigma';
    if (cat === 'habits') return 'checklist';
    if (cat === 'meta' || cat === 'journey') return tier === 'legendary' ? 'gem' : 'compass';
    return 'award';
  }

  function getWinIconSvg(key, className = 'ach-svg-icon') {
    const body = ICONS[key] || ICONS.star;
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  return {
    ICONS,
    getWinIconKey,
    getWinIconSvg
  };
}));
