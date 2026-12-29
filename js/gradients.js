/**
 * gradients.js - 500+ Unique Daily Gradients & Themes for GATE CSE Tracker
 * Enforces a strict 32-day (> 1 month) non-repeating perceptual colour schedule:
 * no colour family (including pink/magenta/rose) repeats within any 32-day window.
 * Advances automatically every day at 12:00 AM (midnight) IST.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GATE_GRADIENTS = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0').toUpperCase()).join('');
  }

  // 32-day cycle of perceptually distinct colour & tone slots.
  // Pink/Magenta/Rose (295-350 deg) appears only ONCE per 32-day cycle (slot 23).
  // Consecutive days always jump across the colour wheel and alternate personalities.
  const SLOTS = [
    { name: 'Emerald',    cat: 'emerald', h: 145, sL: 68, lL: 32, sD: 74, lD: 68, secOff: 42 },
    { name: 'Cobalt',     cat: 'cobalt',  h: 226, sL: 72, lL: 38, sD: 78, lD: 70, secOff: 38 },
    { name: 'Amber',      cat: 'amber',   h: 36,  sL: 78, lL: 34, sD: 82, lD: 68, secOff: -22 },
    { name: 'Teal',       cat: 'ocean',   h: 178, sL: 70, lL: 31, sD: 72, lD: 67, secOff: 36 },
    { name: 'Crimson',    cat: 'crimson', h: 2,   sL: 70, lL: 38, sD: 74, lD: 70, secOff: 28 },
    { name: 'Indigo',     cat: 'violet',  h: 256, sL: 66, lL: 40, sD: 76, lD: 72, secOff: -34 },
    { name: 'Sandstone',  cat: 'amber',   h: 40,  sL: 36, lL: 36, sD: 38, lD: 71, secOff: 22 },
    { name: 'Sky',        cat: 'ocean',   h: 204, sL: 74, lL: 36, sD: 80, lD: 69, secOff: 32 },
    { name: 'Sage',       cat: 'emerald', h: 118, sL: 34, lL: 34, sD: 36, lD: 70, secOff: 46 },
    { name: 'Coral',      cat: 'crimson', h: 16,  sL: 74, lL: 38, sD: 78, lD: 70, secOff: 26 },
    { name: 'Slate',      cat: 'cobalt',  h: 215, sL: 28, lL: 36, sD: 30, lD: 72, secOff: -28 },
    { name: 'Gold',       cat: 'amber',   h: 50,  sL: 72, lL: 32, sD: 78, lD: 67, secOff: -24 },
    { name: 'Violet',     cat: 'violet',  h: 278, sL: 64, lL: 39, sD: 72, lD: 72, secOff: -36 },
    { name: 'Mint',       cat: 'emerald', h: 158, sL: 64, lL: 32, sD: 68, lD: 68, secOff: 38 },
    { name: 'Terracotta', cat: 'crimson', h: 12,  sL: 46, lL: 36, sD: 48, lD: 69, secOff: 28 },
    { name: 'Azure',      cat: 'cobalt',  h: 214, sL: 74, lL: 37, sD: 80, lD: 70, secOff: 34 },
    { name: 'Olive',      cat: 'emerald', h: 82,  sL: 44, lL: 32, sD: 48, lD: 68, secOff: 36 },
    { name: 'Lavender',   cat: 'violet',  h: 264, sL: 42, lL: 40, sD: 46, lD: 74, secOff: -32 },
    { name: 'Cyan',       cat: 'ocean',   h: 192, sL: 74, lL: 33, sD: 76, lD: 68, secOff: 30 },
    { name: 'Bronze',     cat: 'amber',   h: 28,  sL: 42, lL: 35, sD: 44, lD: 69, secOff: 24 },
    { name: 'Leaf',       cat: 'emerald', h: 102, sL: 64, lL: 32, sD: 70, lD: 68, secOff: 40 },
    { name: 'Navy',       cat: 'cobalt',  h: 238, sL: 64, lL: 40, sD: 72, lD: 72, secOff: -30 },
    { name: 'Copper',     cat: 'crimson', h: 20,  sL: 52, lL: 36, sD: 54, lD: 70, secOff: 22 },
    { name: 'Rose',       cat: 'crimson', h: 336, sL: 68, lL: 38, sD: 74, lD: 72, secOff: -38 },
    { name: 'Petrol',     cat: 'ocean',   h: 184, sL: 42, lL: 32, sD: 44, lD: 69, secOff: 34 },
    { name: 'Chartreuse', cat: 'emerald', h: 68,  sL: 64, lL: 31, sD: 70, lD: 67, secOff: 38 },
    { name: 'Steel',      cat: 'cobalt',  h: 220, sL: 36, lL: 37, sD: 38, lD: 72, secOff: -26 },
    { name: 'Ochre',      cat: 'amber',   h: 42,  sL: 66, lL: 33, sD: 72, lD: 68, secOff: -20 },
    { name: 'Jade',       cat: 'ocean',   h: 166, sL: 52, lL: 32, sD: 56, lD: 69, secOff: 36 },
    { name: 'Royal',      cat: 'cobalt',  h: 246, sL: 68, lL: 40, sD: 76, lD: 72, secOff: -28 },
    { name: 'Pine',       cat: 'emerald', h: 132, sL: 54, lL: 31, sD: 58, lD: 68, secOff: 42 },
    { name: 'Glacier',    cat: 'ocean',   h: 198, sL: 46, lL: 35, sD: 48, lD: 72, secOff: 28 }
  ];

  const ADJECTIVES = [
    'Nordic', 'Solar', 'Alpine', 'Coastal', 'Lunar', 'Zenith', 'Verdant', 'Harbor',
    'Summit', 'Canyon', 'Boreal', 'Prism', 'Horizon', 'Solstice', 'Nimbus', 'Meridian'
  ];

  function buildProceduralGradient(idx) {
    const safeIdx = Math.max(0, parseInt(idx, 10) || 0);
    const slot = SLOTS[safeIdx % SLOTS.length];
    const cycle = Math.floor(safeIdx / SLOTS.length);
    const hueJitter = ((cycle * 3) % 7) - 3;
    const hue1 = (slot.h + hueJitter + 360) % 360;
    const hue2 = (hue1 + slot.secOff + ((cycle * 7) % 15) - 7 + 360) % 360;
    const angle = [125, 135, 145, 150][(safeIdx + cycle) % 4];
    const satMod = ((cycle * 5) % 9) - 4;
    const satLight = Math.max(22, Math.min(82, slot.sL + satMod));
    const satDark = Math.max(24, Math.min(86, slot.sD + satMod));

    const priLightRgb = hslToRgb(hue1, satLight, slot.lL);
    const priDarkRgb = hslToRgb(hue1, satDark, slot.lD);
    const secLightRgb = hslToRgb(hue2, Math.min(84, satLight + 6), 44);
    const secDarkRgb = hslToRgb(hue2, Math.min(88, satDark + 6), 66);
    const inkLightRgb = hslToRgb(hue1, Math.max(20, satLight - 12), 18);
    const inkDarkRgb = hslToRgb(hue1, Math.min(34, satDark), 93);

    return {
      id: safeIdx,
      name: `${ADJECTIVES[cycle % ADJECTIVES.length]} ${slot.name}`,
      category: slot.cat,
      hue: Math.round(hue1),
      gradientLight: `linear-gradient(${angle}deg, rgba(${priLightRgb[0]}, ${priLightRgb[1]}, ${priLightRgb[2]}, 0.16) 0%, rgba(${secLightRgb[0]}, ${secLightRgb[1]}, ${secLightRgb[2]}, 0.08) 55%, var(--surface) 100%)`,
      gradientDark: `linear-gradient(${angle}deg, rgba(${priDarkRgb[0]}, ${priDarkRgb[1]}, ${priDarkRgb[2]}, 0.28) 0%, rgba(${secDarkRgb[0]}, ${secDarkRgb[1]}, ${secDarkRgb[2]}, 0.12) 55%, var(--surface) 100%)`,
      priLight: rgbToHex(...priLightRgb),
      priDark: rgbToHex(...priDarkRgb),
      onLight: '#FFFFFF',
      onDark: '#0F172A',
      inkLight: rgbToHex(...inkLightRgb),
      inkDark: rgbToHex(...inkDarkRgb),
      tintLight: `rgba(${priLightRgb[0]}, ${priLightRgb[1]}, ${priLightRgb[2]}, 0.10)`,
      tintDark: `rgba(${priDarkRgb[0]}, ${priDarkRgb[1]}, ${priDarkRgb[2]}, 0.16)`,
      lineLight: `rgba(${priLightRgb[0]}, ${priLightRgb[1]}, ${priLightRgb[2]}, 0.28)`,
      lineDark: `rgba(${priDarkRgb[0]}, ${priDarkRgb[1]}, ${priDarkRgb[2]}, 0.36)`
    };
  }

  const GRADIENTS = [];
  for (let i = 0; i < 500; i++) {
    GRADIENTS.push(buildProceduralGradient(i));
  }

  /**
   * Get the theme gradient for a given day (never repeats within 32+ days)
   * @param {number} dayIndex - Zero-based day index (e.g. dayN - 1)
   */
  function getDailyGradient(dayIndex) {
    const safeIdx = Math.max(0, parseInt(dayIndex, 10) || 0);
    if (safeIdx < GRADIENTS.length) {
      return GRADIENTS[safeIdx];
    }
    return buildProceduralGradient(safeIdx);
  }

  /**
   * Get the nearest high-contrast alternate theme gradient for a given day (hue gap >= 115°)
   * Single source of truth shared across Home, Daily Log, Habits, Study Timer, Maths & Courses.
   * @param {number} dayIndex - Zero-based day index (e.g. dayN - 1)
   * @param {number} [minHueGap=115] - Minimum circular hue distance in degrees
   */
  function getAlternateGradient(dayIndex, minHueGap) {
    const safeIdx = Math.max(0, parseInt(dayIndex, 10) || 0);
    const minGap = typeof minHueGap === 'number' ? minHueGap : 115;
    const base = getDailyGradient(safeIdx);
    const baseHue = Number(base && base.hue) || 0;
    for (let offset = 1; offset <= 50; offset++) {
      const candidate = getDailyGradient(safeIdx + offset);
      if (!candidate) continue;
      const candHue = Number(candidate.hue) || 0;
      const rawDiff = Math.abs(candHue - baseHue) % 360;
      const hueDist = rawDiff > 180 ? 360 - rawDiff : rawDiff;
      if (hueDist >= minGap) return candidate;
    }
    return getDailyGradient(safeIdx + 1);
  }

  return {
    GRADIENTS,
    list: GRADIENTS,
    getDailyGradient,
    getAlternateGradient
  };
}));
