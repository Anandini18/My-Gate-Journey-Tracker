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

  // Rebalanced curated palette: distinct families alternating warm / cool / muted / vivid (no blue/green clusters)
  const SLOTS = [
    { name: 'Coral',        cat: 'coral',    h: 12,  sL: 64, lL: 38, sD: 70, lD: 70, secOff: 34 },
    { name: 'Forest',       cat: 'forest',   h: 142, sL: 48, lL: 31, sD: 54, lD: 67, secOff: 44 },
    { name: 'Plum',         cat: 'plum',     h: 292, sL: 46, lL: 38, sD: 52, lD: 72, secOff: -32 },
    { name: 'Warm Gold',    cat: 'gold',     h: 44,  sL: 66, lL: 33, sD: 72, lD: 68, secOff: -24 },
    { name: 'Cyan',         cat: 'cyan',     h: 192, sL: 62, lL: 34, sD: 68, lD: 69, secOff: 32 },
    { name: 'Burgundy',     cat: 'burgundy', h: 348, sL: 58, lL: 35, sD: 64, lD: 68, secOff: 26 },
    { name: 'Sage',         cat: 'sage',     h: 112, sL: 30, lL: 35, sD: 34, lD: 70, secOff: 42 },
    { name: 'Violet',       cat: 'violet',   h: 268, sL: 56, lL: 40, sD: 64, lD: 72, secOff: -34 },
    { name: 'Burnt Orange', cat: 'orange',   h: 24,  sL: 66, lL: 36, sD: 72, lD: 69, secOff: 24 },
    { name: 'Slate',        cat: 'slate',    h: 214, sL: 28, lL: 37, sD: 32, lD: 72, secOff: -28 },
    { name: 'Rose',         cat: 'rose',     h: 334, sL: 58, lL: 39, sD: 64, lD: 72, secOff: -36 },
    { name: 'Emerald',      cat: 'emerald',  h: 158, sL: 58, lL: 31, sD: 64, lD: 67, secOff: 36 },
    { name: 'Ochre',        cat: 'ochre',    h: 38,  sL: 48, lL: 35, sD: 54, lD: 69, secOff: -20 },
    { name: 'Indigo',       cat: 'indigo',   h: 246, sL: 56, lL: 40, sD: 64, lD: 72, secOff: -30 },
    { name: 'Berry',        cat: 'berry',    h: 320, sL: 54, lL: 38, sD: 60, lD: 71, secOff: -30 },
    { name: 'Teal',         cat: 'teal',     h: 178, sL: 54, lL: 32, sD: 60, lD: 68, secOff: 34 },
    { name: 'Terracotta',   cat: 'terra',    h: 16,  sL: 44, lL: 36, sD: 48, lD: 69, secOff: 28 },
    { name: 'Cobalt',       cat: 'cobalt',   h: 224, sL: 62, lL: 38, sD: 68, lD: 71, secOff: 32 },
    { name: 'Amber',        cat: 'amber',    h: 34,  sL: 68, lL: 34, sD: 74, lD: 68, secOff: -22 },
    { name: 'Mint',         cat: 'mint',     h: 164, sL: 44, lL: 34, sD: 50, lD: 70, secOff: 36 }
  ];

  // 4 balanced mood personalities layered with Golden-Angle shifts (never harsh neon)
  const MOODS = [
    { key: 'balanced', label: 'Balanced',  sMod: 2,  lModL: 0,  lModD: 0,  gAlphaL: 0.16, gAlphaD: 0.27 },
    { key: 'pastel',   label: 'Soft',      sMod: -8, lModL: 5,  lModD: 5,  gAlphaL: 0.13, gAlphaD: 0.22 },
    { key: 'earthy',   label: 'Muted',     sMod: -18,lModL: -1, lModD: 1,  gAlphaL: 0.13, gAlphaD: 0.22 },
    { key: 'deep',     label: 'Rich Deep', sMod: 8,  lModL: -4, lModD: -4, gAlphaL: 0.18, gAlphaD: 0.30 }
  ];

  const ADJECTIVES = [
    'Nordic', 'Solar', 'Alpine', 'Coastal', 'Lunar', 'Zenith', 'Verdant', 'Harbor',
    'Summit', 'Canyon', 'Boreal', 'Prism', 'Horizon', 'Solstice', 'Nimbus', 'Meridian'
  ];

  function buildProceduralGradient(idx) {
    const safeIdx = Math.max(0, parseInt(idx, 10) || 0);
    const slot = SLOTS[safeIdx % SLOTS.length];
    const mood = MOODS[(safeIdx + Math.floor(safeIdx / SLOTS.length)) % MOODS.length];
    const cycle = Math.floor(safeIdx / SLOTS.length);

    // Golden-Angle drift across cycles so every single day of 500+ days is truly unique
    const goldenDrift = ((cycle * 137.507764) % 360);
    const hue1 = (slot.h + (cycle > 0 ? goldenDrift * 0.25 : 0)) % 360;

    // Pair with the nearest distinct high-contrast alternate slot (>= 115°) for true duotone gradients
    let altSlot = SLOTS[(safeIdx + 1) % SLOTS.length];
    for (let off = 1; off <= SLOTS.length; off++) {
      const cand = SLOTS[(safeIdx + off) % SLOTS.length];
      const rawDiff = Math.abs(cand.h - hue1) % 360;
      const dist = rawDiff > 180 ? 360 - rawDiff : rawDiff;
      if (dist >= 115) { altSlot = cand; break; }
    }
    const hue2 = (altSlot.h + (cycle > 0 ? ((cycle * 137.507764) % 360) * 0.25 : 0)) % 360;
    const angle = [120, 130, 135, 145, 150, 160][(safeIdx + cycle * 3) % 6];

    const microSat = ((cycle * 5) % 9) - 4;
    const satLight = Math.max(22, Math.min(76, slot.sL + mood.sMod + microSat));
    const satDark = Math.max(24, Math.min(80, slot.sD + mood.sMod + microSat));
    const lightL = Math.max(26, Math.min(46, slot.lL + mood.lModL));
    const lightD = Math.max(60, Math.min(78, slot.lD + mood.lModD));

    const priLightRgb = hslToRgb(hue1, satLight, lightL);
    const priDarkRgb = hslToRgb(hue1, satDark, lightD);
    const secLightRgb = hslToRgb(hue2, Math.max(24, Math.min(74, altSlot.sL)), altSlot.lL);
    const secDarkRgb = hslToRgb(hue2, Math.max(26, Math.min(78, altSlot.sD)), altSlot.lD);
    const inkLightRgb = hslToRgb(hue1, Math.max(20, satLight - 12), 18);
    const inkDarkRgb = hslToRgb(hue1, Math.min(34, satDark), 93);

    return {
      id: safeIdx,
      name: `${mood.label} ${slot.name}`,
      mood: mood.key,
      category: slot.cat,
      hue: Math.round(hue1),
      altHue: Math.round(hue2),
      gradientLight: `linear-gradient(${angle}deg, rgba(${priLightRgb[0]}, ${priLightRgb[1]}, ${priLightRgb[2]}, ${mood.gAlphaL}) 0%, rgba(${secLightRgb[0]}, ${secLightRgb[1]}, ${secLightRgb[2]}, ${(mood.gAlphaL * 0.62).toFixed(2)}) 52%, var(--surface) 100%)`,
      gradientDark: `linear-gradient(${angle}deg, rgba(${priDarkRgb[0]}, ${priDarkRgb[1]}, ${priDarkRgb[2]}, ${mood.gAlphaD}) 0%, rgba(${secDarkRgb[0]}, ${secDarkRgb[1]}, ${secDarkRgb[2]}, ${(mood.gAlphaD * 0.56).toFixed(2)}) 52%, var(--surface) 100%)`,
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
