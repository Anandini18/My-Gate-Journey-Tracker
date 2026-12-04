/* ==========================================================================
   celebrations.js - Achievements Celebration, Day Themes, SVG Scenes & Effects
   Vanilla ES6+ only. Zero external dependencies.
   ========================================================================== */

(function (root) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function prefersReducedMotion() {
    try {
      return typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // 1. Weekday Themes (0 = Sunday .. 6 = Saturday) — 56+ Original GATE Quotes
  // --------------------------------------------------------------------------
  const THEMES = {
    0: {
      key: 'sunday',
      name: 'Stronger Sunday',
      emoji: '🌅',
      ribbon: '🌅 Stronger Sunday Win!',
      palette: ['#10B981', '#14B8A6', '#34D399', '#5EEAD4', '#FBBF24'],
      scenes: ['summit', 'podium', 'trophy', 'gradcap'],
      effects: ['sparkles', 'balloons', 'spotlight'],
      quotes: [
        'Every quiet Sunday revision builds the calm you will carry into the exam hall.',
        'Small progress is still progress, Nandini — especially when the world rests.',
        'You are planting roots today that will bloom into a top GATE rank.',
        'Consistency on gentle days is what separates finishers from quitters.',
        'One chapter reviewed today is one less doubt on exam morning.',
        'Steady, unhurried mastery beats last-minute panic every single time.',
        'Your future self at IIT will thank you for this Sunday focus.',
        'Breathe, reflect, and keep stacking those honest study blocks.'
      ]
    },
    1: {
      key: 'monday',
      name: 'Momentum Monday',
      emoji: '🚀',
      ribbon: '🚀 Momentum Monday Win!',
      palette: ['#F97316', '#EF4444', '#FB923C', '#FBBF24', '#F43F5E'],
      scenes: ['rocket', 'victorylap', 'jump', 'fistpump'],
      effects: ['streamers', 'sparkles', 'spotlight'],
      quotes: [
        'Every lecture you finish is a vote for the future you.',
        'Start the week with intent, and momentum will carry the heavy lifting.',
        'You didn’t come this far to only come this far, Nandini.',
        'Monday discipline sets the rhythm for seven straight days of growth.',
        'Launch early, stay curious, and let solved problems fuel your drive.',
        'Big GATE dreams are built out of ordinary Monday mornings.',
        'The hardest part is starting — and you just proved you can.',
        'Keep the throttle steady; your trajectory is pointing straight up.'
      ]
    },
    2: {
      key: 'tuesday',
      name: 'Tough-it-out Tuesday',
      emoji: '💪',
      ribbon: '💪 Tough-it-out Tuesday Win!',
      palette: ['#38BDF8', '#3B82F6', '#60A5FA', '#0EA5E9', '#A5F3FC'],
      scenes: ['flex', 'fistpump', 'summit', 'victorylap'],
      effects: ['sparkles', 'spotlight', 'emoji'],
      quotes: [
        'Hard concepts only stay hard until you refuse to walk away from them.',
        'Tough topics are where rankers pull ahead — lean right in, Nandini.',
        'Grit is doing the next lecture even when the last one felt dense.',
        'Every tricky numerical you crack makes the real paper feel lighter.',
        'Strength isn’t loud; it’s showing up for one more problem set.',
        'Rank 1 is built one revision at a time.',
        'Discomfort means your brain is wiring new pathways — keep going.',
        'You are tougher than the toughest GATE CSE syllabus section.'
      ]
    },
    3: {
      key: 'wednesday',
      name: 'Wisdom Wednesday',
      emoji: '🦉',
      ribbon: '🦉 Wisdom Wednesday Win!',
      palette: ['#A855F7', '#8B5CF6', '#C084FC', '#E879F9', '#38BDF8'],
      scenes: ['gradcap', 'trophy', 'dance', 'podium'],
      effects: ['sparkles', 'balloons', 'spotlight'],
      quotes: [
        'True understanding turns a 10-minute problem into a 30-second insight.',
        'Ask “why” until the algorithm feels like second nature, Nandini.',
        'Depth over speed today creates effortless speed on exam day.',
        'Every PYQ you dissect reveals how the exam thinks.',
        'Wisdom is turning yesterday’s mistakes into today’s checklist.',
        'Clarity is earned in the quiet minutes after a lecture ends.',
        'Connect the dots across subjects — that is where magic happens.',
        'Midweek focus, razor-sharp concepts, unstoppable confidence.'
      ]
    },
    4: {
      key: 'thursday',
      name: 'Thunder Thursday',
      emoji: '⚡',
      ribbon: '⚡ Thunder Thursday Win!',
      palette: ['#FACC15', '#F59E0B', '#FDE047', '#FB923C', '#38BDF8'],
      scenes: ['fistpump', 'jump', 'rocket', 'flex'],
      effects: ['fireworks', 'sparkles', 'streamers'],
      quotes: [
        'Bring thunder to your checklist — one ticked box at a time!',
        'High energy, clear target, zero excuses — you are in your zone, Nandini.',
        'Let your consistency make the noise for you.',
        'A single focused hour today can unlock a whole chapter.',
        'Strike fast on easy concepts, stay patient on deep ones.',
        'You are building unstoppable exam-day stamina right now.',
        'Keep the spark alive; the finish line is closer than it looks.',
        'Charge forward — every solved question sharpens your edge.'
      ]
    },
    5: {
      key: 'friday',
      name: 'Fire Friday',
      emoji: '🔥',
      ribbon: '🔥 Fire Friday Win!',
      palette: ['#EC4899', '#F43F5E', '#FB7185', '#F97316', '#FBBF24'],
      scenes: ['dance', 'jump', 'victorylap', 'trophy'],
      effects: ['streamers', 'fireworks', 'emoji'],
      quotes: [
        'Small progress is still progress, Nandini — and today you brought the fire!',
        'Finish the week strong so your weekend revision feels like a victory lap.',
        'Passion gets you started; Friday discipline keeps the flame roaring.',
        'Look how much further ahead you are than a month ago.',
        'Every lecture logged today is a brick in your dream IIT tower.',
        'Turn that Friday fatigue into Friday fire — one more win!',
        'Your dedication is contagious; keep burning bright.',
        'Celebrate the grind, because the grind is shaping a champion.'
      ]
    },
    6: {
      key: 'saturday',
      name: 'Super Saturday',
      emoji: '🏆',
      ribbon: '🏆 Super Saturday Win!',
      palette: ['#F59E0B', '#FBBF24', '#FDE68A', '#14B8A6', '#8B5CF6'],
      scenes: ['podium', 'trophy', 'gradcap', 'dance'],
      effects: ['fireworks', 'balloons', 'spotlight'],
      quotes: [
        'Saturdays are for mocks, deep reviews, and stepping onto the podium.',
        'Every mock test is a rehearsal for your best performance, Nandini.',
        'Celebrate how far you’ve climbed, then eye the next summit.',
        'Champions use weekends to consolidate what weekdays built.',
        'Gold medals are won in practice long before February arrives.',
        'Your effort today is writing a story you’ll be proud to tell.',
        'Stand tall — every unlocked win proves your commitment is real.',
        'Super Saturday energy: review, refine, and rise higher!'
      ]
    }
  };

  const RARITY_COLORS = {
    common: { color: '#94A3B8', label: 'COMMON', confettiCount: 60 },
    uncommon: { color: '#10B981', label: 'UNCOMMON', confettiCount: 90 },
    rare: { color: '#3B82F6', label: 'RARE', confettiCount: 130 },
    epic: { color: '#A855F7', label: 'EPIC', confettiCount: 170 },
    legendary: { color: '#F59E0B', label: 'LEGENDARY', confettiCount: 220 }
  };

  let lastSceneUsed = null;
  let activeOverlayCleanup = null;
  let audioCtxInstance = null;
  let overrideThemeDay = null;

  function getDayPriColor() {
    try {
      const val = getComputedStyle(document.documentElement).getPropertyValue('--home-pri').trim();
      if (val) return val;
    } catch (e) {}
    return '#14B8A6';
  }

  function getTodayTheme(dateInput) {
    const raw = dateInput instanceof Date ? new Date(dateInput.getTime()) : new Date();
    if (raw.getHours() < 5) {
      raw.setDate(raw.getDate() - 1);
    }
    const dow = (typeof overrideThemeDay === 'number' && overrideThemeDay >= 0 && overrideThemeDay <= 6)
      ? overrideThemeDay
      : raw.getDay();
    const base = THEMES[dow] || THEMES[0];
    const dayPri = (typeof overrideThemeDay === 'number') ? base.palette[0] : getDayPriColor();
    return {
      ...base,
      dow,
      dayPri,
      accent: base.palette[0],
      accent2: base.palette[1] || dayPri,
      palette: [dayPri, ...base.palette]
    };
  }

  function setThemeDay(dayIdx) {
    if (dayIdx === null || dayIdx === undefined) {
      overrideThemeDay = null;
    } else {
      const n = Number(dayIdx);
      overrideThemeDay = (Number.isInteger(n) && n >= 0 && n <= 6) ? n : null;
    }
    const backdrop = document.querySelector('.ach-modal-backdrop, .win-modal-backdrop');
    if (backdrop) {
      const t = getTodayTheme();
      backdrop.style.setProperty('--theme-accent', t.accent);
      backdrop.style.setProperty('--theme-accent-2', t.accent2);
      backdrop.style.setProperty('--theme-glow', t.accent);
      const ribbon = backdrop.querySelector('.ach-theme-ribbon');
      if (ribbon) ribbon.textContent = `${t.emoji} ${t.name}`;
    }
    return getTodayTheme();
  }

  function pickQuote(theme, winId) {
    const list = theme.quotes || THEMES[0].quotes;
    let hash = Date.now();
    const s = String(winId || 'gate');
    for (let i = 0; i < s.length; i++) {
      hash = ((hash << 5) - hash) + s.charCodeAt(i);
    }
    return list[Math.abs(hash) % list.length];
  }

  function pickScene(tier, theme) {
    const pool = (tier === 'legendary' || tier === 'epic')
      ? ['trophy', 'podium', 'rocket', 'summit', 'gradcap']
      : (theme.scenes || ['jump', 'fistpump', 'dance', 'flex']);
    const candidates = pool.filter(s => s !== lastSceneUsed);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    lastSceneUsed = chosen;
    return chosen;
  }

  // --------------------------------------------------------------------------
  // 2. 10 Hand-Drawn Animated Inline SVG Celebrating Scenes
  // --------------------------------------------------------------------------
  function renderSceneSvg(sceneKey) {
    const stroke = 'currentColor';
    const accent = 'var(--celebrate-accent, var(--home-pri, #14B8A6))';
    switch (sceneKey) {
      case 'jump':
        return `
          <svg class="celebrate-scene-svg scene-jump" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse class="svg-shadow" cx="60" cy="108" rx="22" ry="5" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.45"/>
            <g class="svg-body-jump">
              <circle cx="60" cy="30" r="10" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path d="M56 32 Q60 36 64 32" fill="none" stroke="${stroke}" stroke-width="1.8"/>
              <line x1="60" y1="40" x2="60" y2="70" stroke="${stroke}" stroke-width="2.8"/>
              <path class="svg-arm-left" d="M60 48 L40 28 L35 20" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-arm-right" d="M60 48 L80 28 L85 20" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-leg-left" d="M60 70 L46 88 L42 98" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-leg-right" d="M60 70 L74 88 L78 98" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            </g>
            <path class="svg-spark" d="M22 24 L26 24 M24 22 L24 26 M96 24 L100 24 M98 22 L98 26" stroke="${accent}" stroke-width="2"/>
          </svg>`;
      case 'fistpump':
        return `
          <svg class="celebrate-scene-svg scene-fistpump" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse cx="56" cy="108" rx="20" ry="4.5" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.4"/>
            <g class="svg-body-bounce">
              <circle cx="56" cy="34" r="10" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <line x1="56" y1="44" x2="56" y2="76" stroke="${stroke}" stroke-width="2.8"/>
              <path d="M56 52 L42 64 L48 72" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <g class="svg-fist-arm">
                <path d="M56 52 L74 36 L78 22" fill="none" stroke="${stroke}" stroke-width="2.8"/>
                <circle cx="79" cy="19" r="4.5" fill="none" stroke="${accent}" stroke-width="2.2"/>
              </g>
              <path d="M56 76 L46 104 M56 76 L68 104" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            </g>
            <text class="svg-yes-burst" x="82" y="42" fill="none" stroke="${accent}" stroke-width="1" font-size="13" font-weight="800">YES!</text>
          </svg>`;
      case 'trophy':
        return `
          <svg class="celebrate-scene-svg scene-trophy" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse cx="60" cy="109" rx="20" ry="4.5" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.4"/>
            <circle cx="60" cy="44" r="9.5" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <line x1="60" y1="53.5" x2="60" y2="82" stroke="${stroke}" stroke-width="2.8"/>
            <path d="M60 60 L44 40 L48 26 M60 60 L76 40 L72 26" fill="none" stroke="${stroke}" stroke-width="2.5"/>
            <path d="M60 82 L49 106 M60 82 L71 106" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <g class="svg-held-trophy">
              <path d="M49 14 H71 V23 C71 29 66 33 60 33 C54 33 49 29 49 23 Z" fill="none" stroke="${accent}" stroke-width="2.2"/>
              <line x1="60" y1="33" x2="60" y2="39" stroke="${accent}" stroke-width="2.2"/>
              <line x1="53" y1="39" x2="67" y2="39" stroke="${accent}" stroke-width="2.2"/>
            </g>
          </svg>`;
      case 'dance':
        return `
          <svg class="celebrate-scene-svg scene-dance" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse cx="60" cy="108" rx="22" ry="4.5" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.4"/>
            <g class="svg-dancer">
              <circle cx="60" cy="30" r="10" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-hip-torso" d="M60 40 Q65 56 58 72" fill="none" stroke="${stroke}" stroke-width="2.8"/>
              <path class="svg-dance-arm-l" d="M60 48 Q42 42 36 28" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-dance-arm-r" d="M60 48 Q78 54 86 38" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-dance-leg-l" d="M58 72 L44 88 L48 104" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-dance-leg-r" d="M58 72 L74 86 L70 104" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            </g>
            <path class="svg-music-note" d="M24 34 V22 L32 20 V30" fill="none" stroke="${accent}" stroke-width="2"/>
            <circle class="svg-music-note" cx="22" cy="34" r="2.2" fill="none" stroke="${accent}" stroke-width="1.8"/>
          </svg>`;
      case 'victorylap':
        return `
          <svg class="celebrate-scene-svg scene-victorylap" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="14" y1="108" x2="106" y2="108" stroke="currentColor" stroke-width="1.8" opacity="0.3" stroke-dasharray="6 4"/>
            <g class="svg-runner">
              <circle cx="58" cy="34" r="9.5" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <line x1="56" y1="43" x2="48" y2="74" stroke="${stroke}" stroke-width="2.8"/>
              <path d="M54 52 L72 44 L76 32" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path d="M54 52 L38 60 L32 52" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-run-leg-1" d="M48 74 L68 86 L78 102" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <path class="svg-run-leg-2" d="M48 74 L34 88 L22 98" fill="none" stroke="${stroke}" stroke-width="2.6"/>
              <line x1="76" y1="16" x2="76" y2="48" stroke="${accent}" stroke-width="2.2"/>
              <path class="svg-flag-wave" d="M76 16 L102 22 L76 30 Z" fill="none" stroke="${accent}" stroke-width="2"/>
            </g>
          </svg>`;
      case 'flex':
        return `
          <svg class="celebrate-scene-svg scene-flex" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse cx="60" cy="108" rx="22" ry="4.5" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.4"/>
            <circle cx="60" cy="34" r="10" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <line x1="60" y1="44" x2="60" y2="76" stroke="${stroke}" stroke-width="3"/>
            <path class="svg-flex-arm-l" d="M60 50 L38 50 L32 34 L38 30" fill="none" stroke="${stroke}" stroke-width="2.8"/>
            <path class="svg-flex-arm-r" d="M60 50 L82 50 L88 34 L82 30" fill="none" stroke="${stroke}" stroke-width="2.8"/>
            <path d="M60 76 L46 104 M60 76 L74 104" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <path class="svg-glint" d="M92 22 L96 14 L100 22 L108 26 L100 30 L96 38 L92 30 L84 26 Z" fill="none" stroke="${accent}" stroke-width="1.8"/>
          </svg>`;
      case 'podium':
        return `
          <svg class="celebrate-scene-svg scene-podium" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="34" y="76" width="52" height="34" rx="4" fill="none" stroke="${accent}" stroke-width="2"/>
            <text x="60" y="99" text-anchor="middle" fill="none" stroke="${accent}" stroke-width="1.2" font-size="16" font-weight="800">1</text>
            <circle cx="60" cy="28" r="9.5" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <line x1="60" y1="37.5" x2="60" y2="62" stroke="${stroke}" stroke-width="2.8"/>
            <path class="svg-wave-arm" d="M60 44 L80 30 L88 18" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <path d="M60 44 L44 54 L40 64" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <path d="M60 62 L51 76 M60 62 L69 76" fill="none" stroke="${stroke}" stroke-width="2.6"/>
          </svg>`;
      case 'gradcap':
        return `
          <svg class="celebrate-scene-svg scene-gradcap" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <ellipse cx="60" cy="108" rx="20" ry="4.5" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.4"/>
            <circle cx="60" cy="46" r="9.5" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <line x1="60" y1="55.5" x2="60" y2="82" stroke="${stroke}" stroke-width="2.8"/>
            <path d="M60 62 L40 44 L36 32 M60 62 L80 44 L84 32" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <path d="M60 82 L50 105 M60 82 L70 105" fill="none" stroke="${stroke}" stroke-width="2.6"/>
            <g class="svg-cap-toss">
              <polygon points="60,12 80,20 60,28 40,20" fill="none" stroke="${accent}" stroke-width="2"/>
              <path d="M48 24 V31 C54 34 66 34 72 31 V24" fill="none" stroke="${accent}" stroke-width="2"/>
              <line x1="78" y1="21" x2="80" y2="33" stroke="${accent}" stroke-width="2"/>
            </g>
          </svg>`;
      case 'rocket':
        return `
          <svg class="celebrate-scene-svg scene-rocket" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <g class="svg-rocket-ship">
              <path d="M60 14 C72 28 74 52 70 76 H50 C46 52 48 28 60 14 Z" fill="none" stroke="${stroke}" stroke-width="2.4"/>
              <circle cx="60" cy="44" r="6.5" fill="none" stroke="${accent}" stroke-width="2.2"/>
              <path d="M50 64 L38 78 L50 76 Z M70 64 L82 78 L70 76 Z" fill="none" stroke="${accent}" stroke-width="2"/>
              <path class="svg-rocket-flame" d="M53 77 L60 104 L67 77 Z" fill="none" stroke="${accent}" stroke-width="2"/>
            </g>
          </svg>`;
      case 'summit':
      default:
        return `
          <svg class="celebrate-scene-svg scene-summit" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="16,108 58,42 104,108" fill="none" stroke="${stroke}" stroke-width="2.2"/>
            <polyline points="44,64 58,70 72,62" fill="none" stroke="${stroke}" stroke-width="1.8" opacity="0.5"/>
            <g class="svg-summit-climber">
              <circle cx="52" cy="24" r="7" fill="none" stroke="${stroke}" stroke-width="2.4"/>
              <line x1="52" y1="31" x2="54" y2="48" stroke="${stroke}" stroke-width="2.4"/>
              <path d="M53 37 L66 32" stroke="${stroke}" stroke-width="2.2"/>
              <path d="M54 48 L47 58 M54 48 L62 56" stroke="${stroke}" stroke-width="2.2"/>
              <line x1="68" y1="16" x2="68" y2="48" stroke="${accent}" stroke-width="2.2"/>
              <path class="svg-flag-wave" d="M68 16 L90 22 L68 28 Z" fill="none" stroke="${accent}" stroke-width="2"/>
            </g>
          </svg>`;
    }
  }

  // --------------------------------------------------------------------------
  // 3. Web Audio API Synthesizer (Respects Sound On/Off & Autoplay Rules)
  // --------------------------------------------------------------------------
  function getAudioCtx() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtxInstance) audioCtxInstance = new AC();
      if (audioCtxInstance.state === 'suspended') {
        audioCtxInstance.resume().catch(() => {});
      }
      return audioCtxInstance;
    } catch (e) {
      return null;
    }
  }

  function playWinFanfare(store, tier, isLevelUp = false) {
    try {
      if (!store || typeof store.isWinsSoundEnabled !== 'function' || !store.isWinsSoundEnabled()) {
        return;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(isLevelUp ? [100, 40, 100, 40, 140] : [80, 40, 80]); } catch (e) {}
      }

      const ctx = getAudioCtx();
      if (!ctx) return;

      let notes;
      if (isLevelUp) {
        notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      } else if (tier === 'legendary') {
        notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      } else if (tier === 'epic' || tier === 'rare') {
        notes = [523.25, 659.25, 783.99, 1046.5];
      } else {
        notes = [523.25, 659.25, 783.99];
      }

      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = isLevelUp ? 'triangle' : 'sine';
        const t0 = now + idx * 0.085;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.13, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    } catch (e) {
      // Fail silently on restricted environments
    }
  }

  // Unlock AudioContext on first user gesture
  if (typeof document !== 'undefined') {
    const resumeOnce = () => {
      try {
        if (audioCtxInstance && audioCtxInstance.state === 'suspended') {
          audioCtxInstance.resume().catch(() => {});
        }
      } catch (e) {}
      document.removeEventListener('pointerdown', resumeOnce);
      document.removeEventListener('keydown', resumeOnce);
    };
    document.addEventListener('pointerdown', resumeOnce, { passive: true });
    document.addEventListener('keydown', resumeOnce, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 4. Hand-Written <canvas> Confetti & Fireworks Engine
  // --------------------------------------------------------------------------
  function startConfettiCanvas(canvas, options) {
    if (!canvas || prefersReducedMotion()) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    const palette = options.palette || ['#14B8A6', '#FBBF24', '#38BDF8', '#A855F7', '#EC4899'];
    const count = Math.min(240, options.count || 90);
    const hasFireworks = !!options.fireworks;
    const hasGoldRain = !!options.goldRain;

    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    let rafId = null;
    let running = true;

    const onResize = () => {
      if (!running) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const particles = [];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const startX = hasGoldRain && i > count * 0.72
        ? Math.random() * w
        : (fromLeft ? w * 0.15 : w * 0.85) + (Math.random() - 0.5) * 120;
      const startY = hasGoldRain && i > count * 0.72
        ? -20 - Math.random() * 140
        : h * 0.52 + (Math.random() - 0.5) * 80;
      const angle = hasGoldRain && i > count * 0.72
        ? Math.PI / 2 + (Math.random() - 0.5) * 0.3
        : (fromLeft ? -Math.PI / 3 : -Math.PI * 2 / 3) + (Math.random() - 0.5) * 0.85;
      const speed = hasGoldRain && i > count * 0.72 ? (2 + Math.random() * 3) : (6 + Math.random() * 10);

      particles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (hasGoldRain ? 0 : 2),
        size: 5 + Math.random() * 6,
        color: hasGoldRain && i > count * 0.72 ? '#FBBF24' : palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        shape: i % 4 === 0 ? 'circle' : 'rect',
        alpha: 1
      });
    }

    const sparks = [];
    if (hasFireworks) {
      const bursts = [
        { x: w * 0.24, y: h * 0.28 },
        { x: w * 0.76, y: h * 0.26 },
        { x: w * 0.5, y: h * 0.18 }
      ];
      bursts.forEach((b, bIdx) => {
        for (let k = 0; k < 24; k++) {
          const a = (Math.PI * 2 * k) / 24;
          const sp = 2.5 + Math.random() * 4.5;
          sparks.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            color: palette[(bIdx + k) % palette.length],
            life: 1,
            decay: 0.014 + Math.random() * 0.01
          });
        }
      });
    }

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // gravity
        p.vx *= 0.992; // air drag
        p.rot += p.vRot;
        if (p.y > h * 0.85) p.alpha -= 0.02;
        if (p.alpha <= 0 || p.y > h + 40) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      }

      for (let j = 0; j < sparks.length; j++) {
        const s = sparks[j];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.life -= s.decay;
        if (s.life <= 0) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (alive > 0) {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }

  function buildAmbientEffectsHtml(theme, tier) {
    if (prefersReducedMotion()) {
      return `<div class="celebrate-ambient-static" aria-hidden="true"><span>✨</span><span>✨</span></div>`;
    }
    const parts = [];
    if (theme.effects.includes('spotlight') || tier === 'legendary' || tier === 'epic') {
      parts.push(`<div class="celebrate-spotlight" aria-hidden="true"></div>`);
    }
    if (theme.effects.includes('balloons')) {
      for (let i = 0; i < 6; i++) {
        const left = 8 + i * 16;
        const delay = (i * 0.35).toFixed(2);
        const col = theme.palette[i % theme.palette.length];
        parts.push(`<span class="celebrate-balloon" style="left:${left}%;animation-delay:${delay}s;background:${col};" aria-hidden="true"></span>`);
      }
    }
    if (theme.effects.includes('emoji')) {
      const emojis = ['🎉', '🏆', '🔥', '🚀', '📚'];
      for (let i = 0; i < 8; i++) {
        const left = 6 + i * 12;
        const delay = (i * 0.25).toFixed(2);
        parts.push(`<span class="celebrate-emoji-drop" style="left:${left}%;animation-delay:${delay}s;" aria-hidden="true">${emojis[i % emojis.length]}</span>`);
      }
    }
    return parts.join('');
  }

  function animateXpCount(el, targetXp) {
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = `+${targetXp} XP`;
      return;
    }
    const start = performance.now();
    const duration = 650;
    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `+${Math.round(targetXp * eased)} XP`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function animateQuoteWords(el, text) {
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = `“${text}”`;
      return;
    }
    const words = String(text || '').split(' ');
    el.innerHTML = words.map((w, i) =>
      `<span class="celebrate-quote-word" style="animation-delay:${(0.22 + i * 0.045).toFixed(3)}s">${escapeHtml(w)}</span>`
    ).join(' ');
  }

  // --------------------------------------------------------------------------
  // 5. Win & Level-Up Celebration Overlays
  // --------------------------------------------------------------------------
  function showWinOverlay({ win, theme, oldXp, newXp, levelBefore, levelAfter, remainingCount, onContinue, onSkipAll, store }) {
    if (activeOverlayCleanup) activeOverlayCleanup();

    const rarity = RARITY_COLORS[win.tier] || RARITY_COLORS.common;
    const sceneKey = pickScene(win.tier, theme);
    const quote = pickQuote(theme, win.id);
    const winsEngine = window.GATE_WINS_ENGINE || window.WinsEngine;

    const lvlOldInfo = winsEngine ? winsEngine.getLevel(oldXp) : { level: 1, title: 'Novice Aspirant', percent: 0 };
    const lvlNewInfo = winsEngine ? winsEngine.getLevel(newXp) : { level: 1, title: 'Novice Aspirant', percent: 0, xpIntoLevel: 0, xpNeededForLevel: 100 };
    const startPct = lvlOldInfo.level === lvlNewInfo.level ? lvlOldInfo.percent : 0;

    const winsMap = (store && typeof store.getWins === 'function') ? store.getWins() : {};
    const wRecord = winsMap[win.id];
    let unlockedDateText = '';
    if (wRecord && wRecord.unlockedAt === 'retroactive') {
      unlockedDateText = 'Already earned';
    } else {
      const dt = (wRecord && wRecord.unlockedAt) ? new Date(wRecord.unlockedAt) : new Date();
      unlockedDateText = isNaN(dt.getTime())
        ? ''
        : `Unlocked ${dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }

    const overlay = document.createElement('div');
    overlay.className = `celebrate-overlay celebrate-tier-${escapeHtml(win.tier)}`;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'celebrate-win-title');
    overlay.style.setProperty('--celebrate-accent', theme.dayPri);
    overlay.style.setProperty('--celebrate-rarity', rarity.color);

    overlay.innerHTML = `
      <canvas class="celebrate-canvas" aria-hidden="true"></canvas>
      ${buildAmbientEffectsHtml(theme, win.tier)}
      <div class="celebrate-card">
        <div class="celebrate-ribbon">${escapeHtml(theme.ribbon)}</div>
        <div class="celebrate-scene-stage">
          ${renderSceneSvg(sceneKey)}
        </div>
        <div class="celebrate-meta-row">
          <span class="celebrate-rarity-badge">${escapeHtml(rarity.label)}</span>
          <span class="celebrate-xp-badge" id="celebrate-xp-count">+0 XP</span>
          ${unlockedDateText ? `<span class="celebrate-date-badge">${escapeHtml(unlockedDateText)}</span>` : ''}
        </div>
        <h2 class="celebrate-title" id="celebrate-win-title">${escapeHtml(win.title)}</h2>
        <p class="celebrate-personal-msg">
          🎉 Congratulations <strong>Nandini</strong>! You've unlocked “<strong>${escapeHtml(win.title)}</strong>”. Keep going — GATE is getting closer!
        </p>
        <p class="celebrate-desc">${escapeHtml(win.desc)}</p>
        <blockquote class="celebrate-quote" id="celebrate-quote-el"></blockquote>
        <div class="celebrate-xp-progress-wrap">
          <div class="celebrate-xp-progress-labels">
            <span>Lv ${lvlNewInfo.level} · ${escapeHtml(lvlNewInfo.title)}</span>
            <span>${newXp} XP total</span>
          </div>
          <div class="celebrate-xp-track">
            <div class="celebrate-xp-fill" style="width:${startPct}%"></div>
          </div>
        </div>
        <div class="celebrate-actions">
          ${remainingCount > 0 ? `<button type="button" class="btn btn-sm celebrate-skip-btn" data-celebrate-action="skip">Skip all (${remainingCount + 1})</button>` : ''}
          <button type="button" class="btn btn-primary celebrate-continue-btn" data-celebrate-action="continue">
            ${remainingCount > 0 ? `Continue (${remainingCount} more)` : 'Continue'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const canvas = overlay.querySelector('.celebrate-canvas');
    const stopCanvas = startConfettiCanvas(canvas, {
      palette: theme.palette,
      count: rarity.confettiCount,
      fireworks: win.tier === 'epic' || win.tier === 'legendary' || theme.effects.includes('fireworks'),
      goldRain: win.tier === 'legendary'
    });

    animateXpCount(overlay.querySelector('#celebrate-xp-count'), win.xp || 0);
    animateQuoteWords(overlay.querySelector('#celebrate-quote-el'), quote);

    const xpFill = overlay.querySelector('.celebrate-xp-fill');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (xpFill) xpFill.style.width = `${lvlNewInfo.percent}%`;
      });
    });

    playWinFanfare(store, win.tier, false);

    const continueBtn = overlay.querySelector('[data-celebrate-action="continue"]');
    if (continueBtn) setTimeout(() => continueBtn.focus(), 60);

    function cleanup() {
      stopCanvas();
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
      document.body.style.overflow = prevOverflow;
      activeOverlayCleanup = null;
    }

    function handleContinue() {
      cleanup();
      if (typeof onContinue === 'function') onContinue();
    }

    function handleSkip() {
      cleanup();
      if (typeof onSkipAll === 'function') onSkipAll();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        handleContinue();
      }
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        handleContinue();
        return;
      }
      const btn = e.target.closest('[data-celebrate-action]');
      if (!btn) return;
      const act = btn.getAttribute('data-celebrate-action');
      if (act === 'skip') handleSkip();
      else handleContinue();
    });
    document.addEventListener('keydown', onKeyDown);

    activeOverlayCleanup = cleanup;
  }

  function showLevelUpOverlay({ oldLevel, newLevelInfo, totalXp, theme, store, onDone }) {
    if (activeOverlayCleanup) activeOverlayCleanup();

    const overlay = document.createElement('div');
    overlay.className = 'celebrate-overlay celebrate-levelup-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'celebrate-levelup-title');
    overlay.style.setProperty('--celebrate-accent', theme.dayPri);

    overlay.innerHTML = `
      <canvas class="celebrate-canvas" aria-hidden="true"></canvas>
      <div class="celebrate-spotlight" aria-hidden="true"></div>
      <div class="celebrate-card celebrate-levelup-card">
        <div class="celebrate-ribbon">${escapeHtml(theme.ribbon)} · LEVEL UP!</div>
        <div class="celebrate-level-burst-wrap">
          <div class="celebrate-shockwave" aria-hidden="true"></div>
          <div class="celebrate-level-num" id="celebrate-levelup-title">LEVEL ${newLevelInfo.level}</div>
        </div>
        <div class="celebrate-level-title-pill">${escapeHtml(newLevelInfo.title)}</div>
        <p class="celebrate-personal-msg">
          🎊 Congratulations <strong>Nandini</strong>! You have crossed Level ${oldLevel} and reached <strong>Level ${newLevelInfo.level} — ${escapeHtml(newLevelInfo.title)}</strong>!
        </p>
        <div class="celebrate-xp-progress-wrap">
          <div class="celebrate-xp-progress-labels">
            <span>${newLevelInfo.xpToNext > 0 ? `Next goal: ${newLevelInfo.xpToNext} XP to Level ${newLevelInfo.level + 1}` : 'Maximum Level Reached!'}</span>
            <span>${totalXp} XP</span>
          </div>
          <div class="celebrate-xp-track">
            <div class="celebrate-xp-fill" style="width:0%"></div>
          </div>
        </div>
        <div class="celebrate-actions">
          <button type="button" class="btn btn-primary celebrate-continue-btn" data-celebrate-action="done">Awesome, Let’s Go!</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const stopCanvas = startConfettiCanvas(overlay.querySelector('.celebrate-canvas'), {
      palette: ['#FBBF24', theme.dayPri, '#A855F7', '#38BDF8', '#EC4899'],
      count: 230,
      fireworks: true,
      goldRain: true
    });

    const xpFill = overlay.querySelector('.celebrate-xp-fill');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (xpFill) xpFill.style.width = `${newLevelInfo.percent}%`;
      });
    });

    playWinFanfare(store, 'legendary', true);

    const doneBtn = overlay.querySelector('[data-celebrate-action="done"]');
    if (doneBtn) setTimeout(() => doneBtn.focus(), 60);

    function cleanup() {
      stopCanvas();
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
      document.body.style.overflow = prevOverflow;
      activeOverlayCleanup = null;
      if (typeof onDone === 'function') onDone();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        cleanup();
      }
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-celebrate-action="done"]')) {
        cleanup();
      }
    });
    document.addEventListener('keydown', onKeyDown);

    activeOverlayCleanup = cleanup;
  }

  // --------------------------------------------------------------------------
  // 6. Queue Runner & Debug Previews
  // --------------------------------------------------------------------------
  function queueCelebrations(winObjects, opts = {}) {
    const store = opts.store || root.AppState;
    const winsEngine = root.GATE_WINS_ENGINE || root.WinsEngine;
    const isPreview = !!opts.preview;
    const list = (winObjects || []).filter(w => {
      if (!w) return false;
      if (isPreview) return true;
      return !(store && typeof store.isWinCelebrated === 'function' && store.isWinCelebrated(w.id));
    });

    if (list.length === 0) return;

    const theme = getTodayTheme(store && store.getNow ? store.getNow() : new Date());
    const oldXp = typeof opts.oldXp === 'number' ? opts.oldXp : 0;
    const newXp = typeof opts.newXp === 'number' ? opts.newXp : oldXp;
    const oldLevel = winsEngine ? winsEngine.getLevel(oldXp).level : 1;
    const newLevelInfo = winsEngine ? winsEngine.getLevel(newXp) : { level: 1, title: 'Novice Aspirant', percent: 0, xpToNext: 100 };

    let runningXp = oldXp;
    let idx = 0;

    function maybeLevelUpThenFinish() {
      if (newLevelInfo.level > oldLevel) {
        showLevelUpOverlay({
          oldLevel,
          newLevelInfo,
          totalXp: newXp,
          theme,
          store,
          onDone: opts.onComplete
        });
      } else if (typeof opts.onComplete === 'function') {
        opts.onComplete();
      }
    }

    function next() {
      if (idx >= list.length) {
        maybeLevelUpThenFinish();
        return;
      }
      const win = list[idx];
      const prevXp = runningXp;
      runningXp = Math.min(newXp, runningXp + (win.xp || 0));
      if (!isPreview && store && typeof store.addCelebratedWin === 'function') {
        store.addCelebratedWin(win.id);
      }
      const remaining = list.length - idx - 1;
      idx++;
      showWinOverlay({
        win,
        theme,
        oldXp: prevXp,
        newXp: runningXp,
        remainingCount: remaining,
        store,
        onContinue: next,
        onSkipAll: () => {
          if (!isPreview && store && typeof store.addCelebratedWin === 'function') {
            for (let k = idx; k < list.length; k++) {
              store.addCelebratedWin(list[k].id);
            }
          }
          maybeLevelUpThenFinish();
        }
      });
    }

    next();
  }

  function showCatchUpSummaryOverlay({ newWins, oldXp, newXp, theme, store, onDone }) {
    if (!Array.isArray(newWins) || newWins.length === 0) return;
    if (activeOverlayCleanup) activeOverlayCleanup();

    const winsEngine = root.GATE_WINS_ENGINE || root.WinsEngine;
    const oldLevel = winsEngine ? winsEngine.getLevel(oldXp).level : 1;
    const newLevelInfo = winsEngine ? winsEngine.getLevel(newXp) : { level: 1, title: 'Novice Aspirant', percent: 0, xpToNext: 100 };
    const totalXpGained = newWins.reduce((s, w) => s + (w.xp || 0), 0);

    const TIER_RANK = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
    const sorted = [...newWins].sort((a, b) => (TIER_RANK[b.tier] || 0) - (TIER_RANK[a.tier] || 0) || (b.xp || 0) - (a.xp || 0));
    const biggest = sorted[0];
    const previewList = sorted.slice(0, 18);

    const overlay = document.createElement('div');
    overlay.className = 'celebrate-overlay celebrate-catchup-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'celebrate-catchup-title');
    overlay.style.setProperty('--celebrate-accent', theme.accent || theme.dayPri);

    const getIcon = (w) => {
      if (typeof root.getWinIconSvg === 'function' && typeof root.getWinIconKey === 'function') {
        return root.getWinIconSvg(root.getWinIconKey(w), 'ach-svg-icon');
      }
      return '';
    };

    overlay.innerHTML = `
      <canvas class="celebrate-canvas" aria-hidden="true"></canvas>
      <div class="celebrate-card celebrate-catchup-card" style="max-width:560px;">
        <div class="celebrate-ribbon">${escapeHtml(theme.ribbon)}</div>
        <h2 class="celebrate-title" id="celebrate-catchup-title">🎉 Catch-up! You earned ${newWins.length} new wins</h2>
        <p class="celebrate-personal-msg">
          Awesome work <strong>Nandini</strong> — your progress unlocked <strong>+${totalXpGained} XP</strong>${newLevelInfo.level > oldLevel ? ` and pushed you to <strong>Level ${newLevelInfo.level}</strong>` : ''}!
        </p>
        ${biggest ? `
          <div class="celebrate-biggest-highlight">
            <span class="celebrate-rarity-badge">${escapeHtml((biggest.tier || 'common').toUpperCase())}</span>
            <strong>${escapeHtml(biggest.title)}</strong>
            <span>+${biggest.xp} XP</span>
          </div>
        ` : ''}
        <div class="celebrate-catchup-grid">
          ${previewList.map(w => `
            <div class="celebrate-catchup-tile tier-${escapeHtml(w.tier)}" title="${escapeHtml(w.title)} (+${w.xp} XP)">
              <span class="celebrate-catchup-icon">${getIcon(w)}</span>
              <span class="celebrate-catchup-name">${escapeHtml(w.title)}</span>
            </div>
          `).join('')}
          ${sorted.length > previewList.length ? `<div class="celebrate-catchup-more">+${sorted.length - previewList.length} more unlocked</div>` : ''}
        </div>
        <div class="celebrate-actions" style="margin-top:14px;">
          <button type="button" class="btn btn-primary celebrate-continue-btn" data-celebrate-action="done">
            ${newLevelInfo.level > oldLevel ? 'Continue to Level-Up' : 'Awesome!'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const stopCanvas = startConfettiCanvas(overlay.querySelector('.celebrate-canvas'), {
      palette: theme.palette,
      count: 150,
      fireworks: true,
      goldRain: sorted.some(w => w.tier === 'legendary')
    });

    playWinFanfare(store, biggest ? biggest.tier : 'rare', false);

    function cleanup() {
      stopCanvas();
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
      document.body.style.overflow = prevOverflow;
      activeOverlayCleanup = null;
      if (newLevelInfo.level > oldLevel) {
        showLevelUpOverlay({ oldLevel, newLevelInfo, totalXp: newXp, theme, store, onDone });
      } else if (typeof onDone === 'function') {
        onDone();
      }
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') { e.stopPropagation(); cleanup(); }
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-celebrate-action="done"]')) cleanup();
    });
    document.addEventListener('keydown', onKeyDown);
    activeOverlayCleanup = cleanup;
  }

  function previewWin(winId, storeOverride) {
    const store = storeOverride || root.__appStore || root.AppState;
    const wins = root.GATE_WINS || [];
    const win = wins.find(w => w.id === winId) || wins[0];
    if (!win) return;
    const winsEngine = root.GATE_WINS_ENGINE || root.WinsEngine;
    const winsMap = (store && typeof store.getWins === 'function') ? store.getWins() : {};
    const totalXp = winsEngine ? winsEngine.computeTotalXp(winsMap) : (win.xp || 10);
    queueCelebrations([win], {
      store,
      oldXp: Math.max(0, totalXp - (win.xp || 0)),
      newXp: totalXp,
      preview: true
    });
  }

  function previewLevelUp(storeOverride) {
    const store = storeOverride || root.__appStore || root.AppState;
    const winsEngine = root.GATE_WINS_ENGINE || root.WinsEngine;
    const winsMap = (store && typeof store.getWins === 'function') ? store.getWins() : {};
    const totalXp = winsEngine ? winsEngine.computeTotalXp(winsMap) : 75;
    const current = winsEngine ? winsEngine.getLevel(totalXp) : { level: 1, title: 'Novice Aspirant', percent: 40, xpToNext: 125 };
    const maxLvl = (winsEngine && Array.isArray(winsEngine.LEVEL_CONFIG)) ? winsEngine.LEVEL_CONFIG.length : 25;
    const nextLvl = Math.min(maxLvl, current.level + 1);
    const nextCfg = (winsEngine && winsEngine.LEVEL_CONFIG)
      ? (winsEngine.LEVEL_CONFIG.find(l => l.level === nextLvl) || current)
      : { level: nextLvl, title: 'Committed Scholar', minXp: 75 };
    const nextInfo = winsEngine ? winsEngine.getLevel(nextCfg.minXp) : { level: nextLvl, title: nextCfg.title, percent: 15, xpToNext: 125 };
    showLevelUpOverlay({
      oldLevel: current.level,
      newLevelInfo: nextInfo,
      totalXp: nextCfg.minXp,
      theme: getTodayTheme(),
      store
    });
  }

  root.__previewWin = previewWin;
  root.__previewLevelUp = previewLevelUp;
  root.__setThemeDay = setThemeDay;
  root.GateCelebrations = {
    THEMES,
    getTodayTheme,
    setThemeDay,
    queueCelebrations,
    showCatchUpSummaryOverlay,
    showLevelUpOverlay,
    previewWin,
    previewLevelUp
  };
})(typeof window !== 'undefined' ? window : this);
