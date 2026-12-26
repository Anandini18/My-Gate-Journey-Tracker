/**
 * growth_scenes.js - Jointed outlined SVG character rig, 8+ living scenes, and weekday boss monsters
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthScenes = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const MONSTERS = [
    { name: 'Snooze Blob',   svg: '<path d="M-20 12 C-24 -6 -10 -18 0 -18 C12 -18 24 -6 20 12 C14 16 -14 16 -20 12 Z" fill="var(--home-tint)"/><circle cx="-6" cy="-4" r="2" fill="currentColor" stroke="none"/><circle cx="6" cy="-4" r="2" fill="currentColor" stroke="none"/><path d="M-4 4 Q0 1 4 4"/><path d="M12 -22 h6 l-5 5 h6" opacity="0.75"/>' },
    { name: 'Scroll Serpent',svg: '<path d="M-18 14 C-18 0 -6 4 -6 -6 C-6 -16 10 -18 12 -6 C14 4 4 8 18 14" fill="none"/><circle cx="9" cy="-10" r="6" fill="var(--home-tint)"/><circle cx="11" cy="-11" r="1.4" fill="currentColor" stroke="none"/><path d="M15 -9 l5 -2 M15 -9 l4 2"/>' },
    { name: 'Couch Golem',   svg: '<rect x="-18" y="-14" width="36" height="28" rx="6" fill="var(--home-tint)"/><path d="M-10 -4 h6 M4 -4 h6 M-6 6 h12"/><path d="M-22 2 v12 M22 2 v12"/>' },
    { name: 'Procrasti-Cat', svg: '<path d="M-14 14 L-12 -6 L-16 -16 L-6 -10 L6 -10 L16 -16 L12 -6 L14 14 Z" fill="var(--home-tint)"/><circle cx="-5" cy="-2" r="1.5" fill="currentColor" stroke="none"/><circle cx="5" cy="-2" r="1.5" fill="currentColor" stroke="none"/><path d="M-2 3 l2 2 l2 -2 M14 10 Q24 4 20 -4"/>' },
    { name: 'Excuse Ghost',  svg: '<path d="M-15 14 V-4 A15 15 0 0 1 15 -4 V14 L10 9 L5 14 L0 9 L-5 14 L-10 9 Z" fill="var(--home-tint)"/><circle cx="-5" cy="-4" r="2" fill="currentColor" stroke="none"/><circle cx="5" cy="-4" r="2" fill="currentColor" stroke="none"/><ellipse cx="0" cy="4" rx="3" ry="4"/>' },
    { name: 'Midnight Moth', svg: '<path d="M0 -8 C-16 -18 -24 -4 -14 6 C-8 10 -2 4 0 2 C2 4 8 10 14 6 C24 -4 16 -18 0 -8 Z" fill="var(--home-tint)"/><line x1="0" y1="-12" x2="0" y2="12"/><path d="M-3 -14 l-4 -5 M3 -14 l4 -5"/>' },
    { name: 'Lazy Cloud',    svg: '<path d="M-16 10 A9 9 0 0 1 -14 -6 A12 12 0 0 1 10 -8 A9 9 0 0 1 16 10 Z" fill="var(--home-tint)"/><path d="M-6 0 h4 M2 0 h4 M-3 5 Q0 3 3 5"/>' }
  ];

  function mapHabitToScene(habit) {
    if (!habit) return 'cheer';
    const id = String(habit.id || '').toLowerCase();
    const icon = String(habit.icon || '').toLowerCase();
    const title = String(habit.title || '').toLowerCase();
    if (id === 'wake' || icon === 'sunrise' || title.includes('wake')) return 'wakeup';
    if (id === 'exercise' || icon === 'dumbbell' || icon === 'stretch' || title.includes('exercise') || title.includes('push') || title.includes('stretch')) return 'exercise';
    if (id === 'sleep' || icon === 'moon' || icon === 'phoneoff' || title.includes('sleep') || title.includes('bed')) return 'winddown';
    if (id === 'water' || icon === 'droplet' || title.includes('water')) return 'water';
    if (id === 'walk10' || icon === 'footprints' || title.includes('walk')) return 'walk';
    if (icon === 'book' || icon === 'feather' || icon === 'target' || habit.autoType || title.includes('study') || title.includes('read') || title.includes('dsa') || title.includes('lecture') || title.includes('maths')) return 'study';
    return 'cheer';
  }

  function chooseScene(opts) {
    const o = opts || {};
    if (o.previewScene) return o.previewScene;
    const total = Number(o.totalScheduled || 0);
    const done = Number(o.doneCount || 0);
    const now = o.nowDate instanceof Date ? o.nowDate : new Date();
    const h = now.getHours();

    if (total > 0 && done >= total) return 'victory';
    if (o.sleepLogged) return 'sleeping';
    if (o.justTickedHabit) return mapHabitToScene(o.justTickedHabit);

    const wakePending = Boolean(o.wakePending);
    const sleepPending = Boolean(o.sleepPending);
    if (h < 8 && wakePending) return 'wakeup';
    if (h >= 21 && sleepPending) return 'winddown';
    if (o.nextPendingHabit) return mapHabitToScene(o.nextPendingHabit);
    if (done === 0 && h >= 11 && h < 21) return 'exercise';
    return 'exercise';
  }

  /**
   * Builds the single jointed character rig with explicit transform-origin on every joint.
   */
  function renderManRig(scene) {
    const poseClass = `pose-${scene}`;
    return `
      <g class="gr-man ${poseClass}" transform="translate(115, 138)">
        <g class="gr-leg gr-leg-l" style="transform-origin:-6px 22px">
          <path d="M-6 22 L-10 42"/>
          <g class="gr-shin" style="transform-origin:-10px 42px">
            <path d="M-10 42 L-12 60 L-18 60"/>
          </g>
        </g>
        <g class="gr-leg gr-leg-r" style="transform-origin:6px 22px">
          <path d="M6 22 L10 42"/>
          <g class="gr-shin" style="transform-origin:10px 42px">
            <path d="M10 42 L12 60 L18 60"/>
          </g>
        </g>
        <g class="gr-torso" style="transform-origin:0px 22px">
          <path d="M-12 -14 Q0 -18 12 -14 L14 22 Q0 26 -14 22 Z" fill="var(--home-tint)"/>
          <g class="gr-head" style="transform-origin:0px -20px">
            <circle cx="0" cy="-32" r="14" fill="var(--home-tint)"/>
            <path d="M-10 -41 Q-3 -50 2 -44 Q7 -49 11 -40"/>
            <circle cx="-4" cy="-33" r="1.4" fill="currentColor" stroke="none"/>
            <circle cx="4" cy="-33" r="1.4" fill="currentColor" stroke="none"/>
            <path d="M-4 -26 Q0 -23 4 -26"/>
          </g>
          <g class="gr-arm gr-arm-l" style="transform-origin:-12px -10px">
            <path d="M-12 -10 L-22 6"/>
            <g class="gr-forearm" style="transform-origin:-22px 6px">
              <path d="M-22 6 L-26 20"/>
              <circle cx="-26" cy="20" r="2.2" fill="var(--surface)"/>
            </g>
          </g>
          <g class="gr-arm gr-arm-r" style="transform-origin:12px -10px">
            <path d="M12 -10 L22 6"/>
            <g class="gr-forearm" style="transform-origin:22px 6px">
              <path d="M22 6 L26 20"/>
              <circle cx="26" cy="20" r="2.2" fill="var(--surface)"/>
            </g>
          </g>
          ${scene === 'exercise' ? `
          <g class="gr-barbell-group">
            <line x1="-42" y1="-20" x2="42" y2="-20" stroke-width="2.4"/>
            <circle cx="-46" cy="-20" r="10" fill="var(--home-tint)"/>
            <circle cx="-46" cy="-20" r="3.5" fill="var(--home-pri)" stroke="none"/>
            <circle cx="46" cy="-20" r="10" fill="var(--home-tint)"/>
            <circle cx="46" cy="-20" r="3.5" fill="var(--home-pri)" stroke="none"/>
            <rect x="-35" y="-27" width="5" height="14" rx="2" fill="var(--home-tint)"/>
            <rect x="30" y="-27" width="5" height="14" rx="2" fill="var(--home-tint)"/>
            <path class="gr-lift-sparks" d="M-46 -36 l-3 -6 M46 -36 l3 -6 M0 -40 v-7"/>
          </g>` : ''}
        </g>
      </g>`;
  }

  function renderSceneProps(scene) {
    if (scene === 'wakeup') {
      return `
        <g class="gr-prop-wakeup">
          <rect x="44" y="164" width="110" height="22" rx="4" fill="var(--home-tint)"/>
          <rect x="48" y="64" width="44" height="36" rx="4" opacity="0.7"/>
          <circle class="gr-sun-rise" cx="70" cy="84" r="9" fill="var(--home-tint)"/>
          <g class="gr-alarm-shake" transform="translate(175,168)">
            <circle cx="0" cy="0" r="10" fill="var(--home-tint)"/>
            <path d="M0 -5 v5 l3 2 M-8 -9 l-3 -3 M8 -9 l3 -3"/>
          </g>
        </g>`;
    }
    if (scene === 'exercise') {
      return `
        <g class="gr-prop-exercise">
          <path class="gr-sweat-drop" d="M142 84 Q146 90 142 94 Q138 90 142 84 Z" fill="var(--home-tint)"/>
          <path class="gr-sweat-drop" style="animation-delay:0.45s" d="M84 88 Q87 93 84 97 Q81 93 84 88 Z" fill="var(--home-tint)"/>
        </g>`;
    }
    if (scene === 'study') {
      return `
        <g class="gr-prop-study">
          <path d="M52 162 H178"/>
          <rect x="86" y="148" width="42" height="14" rx="2" fill="var(--home-tint)"/>
          <path d="M107 148 V162"/>
          <path d="M156 162 V124 L144 114 H164"/>
          <circle cx="144" cy="122" r="5" fill="var(--home-tint)" opacity="0.8"/>
        </g>`;
    }
    if (scene === 'water') {
      return `
        <g class="gr-prop-water" transform="translate(154,132)">
          <path d="M-8 -10 H8 L6 12 H-6 Z" fill="var(--home-tint)"/>
          <path d="M-6 0 H6"/>
        </g>`;
    }
    if (scene === 'walk') {
      return `
        <g class="gr-prop-walk">
          <path class="gr-ground-scroll" d="M30 198 H195" stroke-dasharray="10 8"/>
        </g>`;
    }
    if (scene === 'winddown') {
      return `
        <g class="gr-prop-winddown">
          <rect x="158" y="146" width="14" height="22" rx="3" fill="var(--home-tint)"/>
          <path d="M161 150 h8 M165 164 h.5"/>
          <circle cx="62" cy="86" r="10" fill="var(--home-tint)" opacity="0.4"/>
        </g>`;
    }
    if (scene === 'sleeping') {
      return `
        <g class="gr-prop-sleeping">
          <rect x="44" y="158" width="126" height="32" rx="8" fill="var(--home-tint)"/>
          <path class="gr-moon-stars" d="M54 68 A10 10 0 1 0 66 80 A8 8 0 1 1 54 68 Z" fill="var(--home-tint)"/>
          <path class="gr-zzz" d="M148 112 h8 l-7 8 h8 M162 96 h6 l-5 6 h6" opacity="0.75"/>
        </g>`;
    }
    if (scene === 'victory') {
      return `
        <g class="gr-prop-victory">
          <path class="gr-trophy-draw" pathLength="1" d="M150 96 h20 v10 a10 10 0 0 1 -20 0 z M160 116 v10 M152 126 h16" fill="var(--home-tint)"/>
          <circle class="gr-star-twinkle" cx="62" cy="82" r="3" fill="var(--home-tint)"/>
          <circle class="gr-star-twinkle" cx="176" cy="76" r="3" fill="var(--home-tint)"/>
          <path class="gr-star-twinkle" d="M84 68 l6 -6 M142 66 l6 6"/>
        </g>`;
    }
    if (scene === 'waiting') {
      return `
        <g class="gr-prop-waiting">
          <rect x="144" y="64" width="102" height="26" rx="10" fill="var(--home-tint)"/>
          <text x="195" y="81" text-anchor="middle" font-size="9.5" fill="currentColor" stroke="none">just 1 push-up?</text>
        </g>`;
    }
    return '';
  }

  function renderMonsterHtml(nowDate, totalScheduled, doneCount, isHit) {
    const dow = nowDate.getDay();
    const monster = MONSTERS[dow % MONSTERS.length];
    const hpMax = Math.max(0, Number(totalScheduled) || 0);
    const hpRem = Math.max(0, hpMax - (Number(doneCount) || 0));
    const defeated = hpMax > 0 && hpRem === 0;

    const hpPips = Array.from({ length: hpMax }, (_, i) => {
      const filled = i < hpRem;
      return `<rect x="${286 + i * 14}" y="198" width="10" height="6" rx="2" fill="${filled ? 'var(--home-pri)' : 'none'}" stroke="var(--home-pri)" stroke-width="1.2" opacity="${filled ? '1' : '0.35'}"/>`;
    }).join('');

    if (defeated) {
      return `
        <g class="gr-chest-drop" transform="translate(330, 162)">
          <rect x="-20" y="-12" width="40" height="26" rx="4" fill="var(--home-tint)"/>
          <path d="M-20 -2 H20 M-4 -2 v8 h8 v-8"/>
          <circle cx="0" cy="-22" r="3" fill="var(--home-pri)" stroke="none"/>
          <text x="0" y="30" text-anchor="middle" font-size="10" fill="currentColor" stroke="none">Defeated! Chest ready</text>
        </g>`;
    }

    return `
      <g class="gr-monster ${isHit ? 'is-hit' : ''}" transform="translate(332, 164)">
        ${monster.svg}
        ${isHit ? '<text class="gr-hp-float" x="0" y="-26" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" stroke="none">-1 HP</text>' : ''}
      </g>
      <text x="332" y="192" text-anchor="middle" font-size="10" fill="currentColor" stroke="none" opacity="0.85">${monster.name} (${hpRem}/${hpMax} HP)</text>
      ${hpPips}`;
  }

  function renderStageSvg(opts) {
    const o = opts || {};
    const now = o.nowDate instanceof Date ? o.nowDate : new Date();
    const scene = chooseScene(o);

    // Slim sunrise-to-moon sky line across top
    const startMins = 5 * 60 + 30;
    const endMins = 22 * 60;
    const curMins = now.getHours() * 60 + now.getMinutes();
    const clamped = Math.max(startMins, Math.min(endMins, curMins < 4 * 60 ? endMins : curMins));
    const u = (clamped - startMins) / (endMins - startMins);
    const sx = 30 + u * 360;
    const sy = 36 - Math.sin(u * Math.PI) * 18;
    const isNight = now.getHours() >= 19 || now.getHours() < 5;

    return `
      <svg class="gr-stage-svg" viewBox="0 0 420 230" fill="none" stroke="var(--home-pri)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Growth quest living scene: ${scene}">
        <path d="M30 36 Q210 4 390 36" stroke="var(--home-line)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <g transform="translate(${sx.toFixed(1)}, ${sy.toFixed(1)})">
          <circle class="gr-celestial-halo" r="9" fill="var(--home-tint)"/>
          ${isNight
            ? '<path d="M2 -4 A5 5 0 1 0 2 4 A3.5 3.5 0 1 1 2 -4 Z" fill="var(--home-pri)" stroke="none"/>'
            : '<circle r="4" fill="var(--home-pri)" stroke="none"/>'}
        </g>
        <line x1="22" y1="198" x2="398" y2="198" stroke="var(--home-line)" stroke-width="1.5"/>
        ${renderSceneProps(scene)}
        ${renderManRig(scene)}
        ${renderMonsterHtml(now, o.totalScheduled, o.doneCount, Boolean(o.monsterHit))}
      </svg>`;
  }

  return {
    MONSTERS,
    mapHabitToScene,
    chooseScene,
    renderStageSvg
  };
}));
