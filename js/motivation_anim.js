/**
 * motivation_anim.js - 50 Cute Outlined Human Animations (Inline SVG + CSS Keyframes)
 * Includes persistent Fisher-Yates shuffle-bag with no cross-bag boundary repeat.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.MotivationAnim = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const BAG_STORAGE_KEY = 'gt_mtv_bag_v1';

  // Shared cute character helper: expressive head + hair tuft, rounded hoodie torso, hands & shoes
  function head(cx, cy, r, extra) {
    const cr = r || 15;
    const x = cx || 80;
    const y = cy || 54;
    return [
      `<circle cx="${x}" cy="${y}" r="${cr}" fill="var(--mtv-soft-fill, rgba(255,255,255,0.05))"/>`,
      `<path d="M${x - cr * 0.72} ${y - cr * 0.58} Q${x - cr * 0.2} ${y - cr * 1.18} ${x + cr * 0.12} ${y - cr * 0.85} Q${x + cr * 0.45} ${y - cr * 1.16} ${x + cr * 0.72} ${y - cr * 0.58}"/>`,
      `<circle class="mtv-eye" cx="${x - cr * 0.34}" cy="${y - cr * 0.06}" r="${Math.max(1.2, cr * 0.11)}" fill="currentColor" stroke="none"/>`,
      `<circle class="mtv-eye" cx="${x + cr * 0.34}" cy="${y - cr * 0.06}" r="${Math.max(1.2, cr * 0.11)}" fill="currentColor" stroke="none"/>`,
      `<circle cx="${x - cr * 0.56}" cy="${y + cr * 0.18}" r="${Math.max(1.8, cr * 0.17)}" fill="currentColor" opacity="0.18" stroke="none"/>`,
      `<circle cx="${x + cr * 0.56}" cy="${y + cr * 0.18}" r="${Math.max(1.8, cr * 0.17)}" fill="currentColor" opacity="0.18" stroke="none"/>`,
      `<path d="M${x - cr * 0.28} ${y + cr * 0.28} Q${x} ${y + cr * 0.56} ${x + cr * 0.28} ${y + cr * 0.28}"/>`,
      extra || ''
    ].join('');
  }

  function wrapSvg(bodyHtml, cls) {
    return `<svg class="mtv-anim-svg ${cls || ''}" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="var(--mtv-stroke, 2.4)" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${bodyHtml}</svg>`;
  }

  function endPt(dStr) {
    const nums = String(dStr || '').match(/-?\d+(\.\d+)?/g);
    if (!nums || nums.length < 2) return null;
    return { x: Number(nums[nums.length - 2]), y: Number(nums[nums.length - 1]) };
  }

  function charPose(opts) {
    const o = opts || {};
    const hx = o.hx || 80;
    const hy = o.hy || 54;
    const hr = o.hr || 15;
    const tx = o.tx || hx;
    const ty = o.ty || (hy + hr + 2);
    const th = o.torsoH || 26;
    const lArm = o.lArm || `M${tx - 10} ${ty + 6} Q${tx - 21} ${ty + 14} ${tx - 22} ${ty + 24}`;
    const rArm = o.rArm || `M${tx + 10} ${ty + 6} Q${tx + 21} ${ty + 14} ${tx + 22} ${ty + 24}`;
    const lLeg = o.noLegs ? '' : (o.lLeg || `M${tx - 6} ${ty + th + 2} L${tx - 10} ${ty + th + 23} L${tx - 15} ${ty + th + 23}`);
    const rLeg = o.noLegs ? '' : (o.rLeg || `M${tx + 6} ${ty + th + 2} L${tx + 10} ${ty + th + 23} L${tx + 15} ${ty + th + 23}`);
    const lHand = endPt(lArm);
    const rHand = endPt(rArm);
    return `
      <g class="mtv-char ${o.bodyCls || 'mtv-char-bob'}">
        ${head(hx, hy, hr)}
        <path d="M${tx - 10} ${ty + 3} Q${tx} ${ty - 1} ${tx + 10} ${ty + 3} L${tx + 12} ${ty + th} Q${tx} ${ty + th + 5} ${tx - 12} ${ty + th} Z" fill="var(--mtv-soft-fill, rgba(255,255,255,0.05))"/>
        <path d="M${tx - 6} ${ty + Math.min(17, th - 4)} H${tx + 6}" opacity="0.45"/>
        <g class="mtv-arm-l ${o.lArmCls || ''}" style="transform-origin:${tx - 10}px ${ty + 6}px">
          <path d="${lArm}"/>
          ${lHand ? `<circle cx="${lHand.x}" cy="${lHand.y}" r="2.2" fill="var(--surface, #111)"/>` : ''}
        </g>
        <g class="mtv-arm-r ${o.rArmCls || ''}" style="transform-origin:${tx + 10}px ${ty + 6}px">
          <path d="${rArm}"/>
          ${rHand ? `<circle cx="${rHand.x}" cy="${rHand.y}" r="2.2" fill="var(--surface, #111)"/>` : ''}
        </g>
        ${lLeg ? `<path class="mtv-leg-l ${o.lLegCls || ''}" style="transform-origin:${tx - 6}px ${ty + th + 2}px" d="${lLeg}"/>` : ''}
        ${rLeg ? `<path class="mtv-leg-r ${o.rLegCls || ''}" style="transform-origin:${tx + 6}px ${ty + th + 2}px" d="${rLeg}"/>` : ''}
      </g>
    `;
  }

  // 50 genuinely varied scenes & animations
  const SCENES = [
    { id: 'desk_cup', name: 'Desk & Steaming Cup', caption: 'Warm cup, open book, calm focus.', prop: '<path d="M24 124 H136"/><rect x="44" y="112" width="38" height="12" rx="3"/><path d="M98 106 H116 V124 H98 Z"/><path d="M116 110 C123 110 123 119 116 119"/><path class="mtv-steam" d="M103 101 Q100 94 105 88 M111 101 Q108 94 113 88"/>', cfg: { hx: 72, hy: 58, lArm: 'M64 80 L54 110', rArm: 'M80 80 L94 110' } },
    { id: 'fist_pump', name: 'Victory Fist Pump', caption: 'Another promise kept.', prop: '<path d="M26 132 H134"/><path class="mtv-star-pulse" d="M122 30 L125 37 L132 40 L125 43 L122 50 L119 43 L112 40 L119 37 Z"/>', cfg: { rArm: 'M88 78 L106 54 L104 42', rArmCls: 'mtv-arm-pump', lArm: 'M72 78 L58 96' } },
    { id: 'joy_jump', name: 'Jumping for Joy', caption: 'Pure momentum in motion.', prop: '<ellipse class="mtv-shadow" cx="80" cy="138" rx="22" ry="4" opacity="0.35"/><path class="mtv-star-pulse" d="M34 36 L36 42 L42 44 L36 46 L34 52 L32 46 L26 44 L32 42 Z"/>', cfg: { bodyCls: 'mtv-jump', lArm: 'M72 78 L52 54', rArm: 'M88 78 L108 54', lLeg: 'M74 102 L62 118', rLeg: 'M86 102 L98 118' } },
    { id: 'climb_stairs', name: 'Climbing Stairs', caption: 'Step by step to the top.', prop: '<path d="M24 134 H58 V116 H92 V98 H128 V134"/><line x1="120" y1="98" x2="120" y2="54"/><path class="mtv-flag" d="M120 55 L142 62 L120 70 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 66, hy: 56, lLegCls: 'mtv-leg-walk', rLegCls: 'mtv-leg-walk-b', lArmCls: 'mtv-arm-wave', rArm: 'M74 78 L92 86' } },
    { id: 'water_sprout', name: 'Watering a Sprout', caption: 'Small daily care grows roots.', prop: '<path d="M28 132 H132"/><path class="mtv-sprout" d="M114 132 V108 M114 118 Q102 108 100 118 Q106 125 114 121 M114 114 Q126 104 128 114 Q122 121 114 117"/><path class="mtv-drop" d="M98 92 L98 98 M104 96 L104 102"/>', cfg: { hx: 64, hy: 60, rArm: 'M72 82 L94 82 L100 76' } },
    { id: 'book_lift', name: 'Book Barbell', caption: 'Brain reps getting stronger.', prop: '<path d="M26 132 H134"/><line class="mtv-barbell" x1="40" y1="42" x2="120" y2="42"/><rect class="mtv-barbell" x="34" y="32" width="12" height="20" rx="3"/><rect class="mtv-barbell" x="114" y="32" width="12" height="20" rx="3"/>', cfg: { lArm: 'M72 78 L54 58 L54 44', rArm: 'M88 78 L106 58 L106 44', lArmCls: 'mtv-arm-pump', rArmCls: 'mtv-arm-pump' } },
    { id: 'book_run', name: 'Running on Books', caption: 'Turning pages into stride.', prop: '<rect x="28" y="122" width="32" height="10" rx="2"/><rect x="64" y="122" width="32" height="10" rx="2"/><rect x="100" y="122" width="32" height="10" rx="2"/>', cfg: { hx: 82, hy: 52, lLegCls: 'mtv-leg-walk', rLegCls: 'mtv-leg-walk-b', lArmCls: 'mtv-arm-wave', rArmCls: 'mtv-arm-wave-b' } },
    { id: 'puzzle_solve', name: 'Puzzle Solved', caption: 'Concepts snapping into place.', prop: '<path d="M28 132 H132"/><path class="mtv-prop-float" d="M108 58 H128 V70 C134 70 134 80 128 80 V92 H108 V58 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L98 74', rArmCls: 'mtv-arm-pump' } },
    { id: 'high_five_star', name: 'Star High-Five', caption: 'Reaching higher every session.', prop: '<path class="mtv-star-pulse" d="M118 32 L123 42 L134 44 L126 52 L128 63 L118 57 L108 63 L110 52 L102 44 L113 42 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 70, hy: 60, rArm: 'M78 82 L104 54', rArmCls: 'mtv-arm-pump' } },
    { id: 'meditate', name: 'Calm Meditation', caption: 'A quiet mind learns twice as fast.', prop: '<path d="M30 132 H130"/><circle class="mtv-prop-float" cx="118" cy="36" r="10"/><circle cx="104" cy="48" r="3"/><circle cx="96" cy="54" r="1.8"/>', cfg: { hx: 80, hy: 62, lArm: 'M72 84 Q60 98 66 106', rArm: 'M88 84 Q100 98 94 106', lLeg: 'M74 108 Q54 114 58 124 L78 124', rLeg: 'M86 108 Q106 114 102 124 L82 124' } },
    { id: 'rocket_ride', name: 'Rocket Launch', caption: 'Trajectory pointing up.', prop: '<path d="M24 134 H136"/><g class="mtv-jump"><path d="M112 28 C124 44 126 68 122 92 H102 C98 68 100 44 112 28 Z" fill="var(--mtv-soft-fill)"/><circle cx="112" cy="58" r="5"/><path class="mtv-flame" d="M106 95 L112 114 L118 95"/></g>', cfg: { hx: 56, hy: 58, rArm: 'M64 80 L84 64', rArmCls: 'mtv-arm-wave' } },
    { id: 'under_tree', name: 'Reading Under a Tree', caption: 'Deep roots, steady shade.', prop: '<path d="M24 132 H136"/><path d="M120 132 V72"/><circle cx="120" cy="56" r="24" fill="var(--mtv-soft-fill)"/><rect x="70" y="96" width="20" height="14" rx="2" fill="var(--surface, #111)"/>', cfg: { hx: 52, hy: 62, lArm: 'M44 84 L42 104', rArm: 'M60 84 L72 98', lLeg: 'M46 108 L40 130', rLeg: 'M58 108 L64 130' } },
    { id: 'whiteboard', name: 'Whiteboard Clarity', caption: 'Explaining it makes it yours.', prop: '<rect x="86" y="42" width="54" height="40" rx="4" fill="var(--mtv-soft-fill)"/><path d="M96 56 H128 M96 66 H118 M100 82 L94 128 M126 82 L132 128"/>', cfg: { hx: 52, hy: 58, rArm: 'M60 80 L94 64', rArmCls: 'mtv-arm-wave' } },
    { id: 'stack_blocks', name: 'Stacking Blocks', caption: 'Bricks become towers.', prop: '<path d="M24 132 H136"/><rect x="104" y="114" width="22" height="18" rx="3"/><rect x="104" y="94" width="22" height="18" rx="3"/><rect class="mtv-prop-float" x="104" y="72" width="22" height="18" rx="3" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L102 80' } },
    { id: 'sip_tea', name: 'Post-Study Tea', caption: 'Pause and let it sink in.', prop: '<path d="M28 132 H132"/><rect x="96" y="80" width="16" height="14" rx="3"/><path d="M112 84 C117 84 117 91 112 91"/><path class="mtv-steam" d="M102 74 Q100 68 104 62"/>', cfg: { hx: 72, hy: 56, rArm: 'M80 78 L96 86' } },
    { id: 'happy_dance', name: 'Happy Study Dance', caption: 'Enjoy the rhythm of progress.', prop: '<path class="mtv-prop-float" d="M36 44 V32 L46 30 V41 M124 40 V28 L134 26 V37"/>', cfg: { bodyCls: 'mtv-dance', lArm: 'M72 78 L54 64', rArm: 'M88 78 L106 64', lLeg: 'M74 102 L64 126', rLeg: 'M86 102 L98 122' } },
    { id: 'stretch', name: 'Morning Stretch', caption: 'Fresh posture, clear mind.', prop: '<path d="M30 132 H130"/><path class="mtv-star-pulse" d="M80 22 L82 28 L88 30 L82 32 L80 38 L78 32 L72 30 L78 28 Z"/>', cfg: { lArm: 'M72 78 Q58 54 64 40', rArm: 'M88 78 Q102 54 96 40', lArmCls: 'mtv-arm-wave', rArmCls: 'mtv-arm-wave-b' } },
    { id: 'cycling', name: 'Steady Cycling', caption: 'Keep pedaling, stay balanced.', prop: '<circle class="mtv-wheel" cx="50" cy="116" r="18"/><circle class="mtv-wheel" cx="112" cy="116" r="18"/><path d="M50 116 L76 92 L102 92 L112 116 M76 92 L82 116 L50 116"/>', cfg: { hx: 78, hy: 48, hr: 13, lArm: 'M78 72 L98 88', rArm: 'M78 72 L102 90', lLeg: 'M76 96 L82 114', rLeg: 'M76 96 L70 110' } },
    { id: 'hold_trophy', name: 'Holding a Trophy', caption: 'Quiet work earns real hardware.', prop: '<path class="mtv-prop-float" d="M104 44 H126 L122 62 H108 Z M115 62 V74 M107 74 H123"/>', cfg: { hx: 70, hy: 58, rArm: 'M78 80 L108 70', rArmCls: 'mtv-arm-pump' } },
    { id: 'sunrise_cheer', name: 'Sunrise Cheer', caption: 'New morning, fresh momentum.', prop: '<path d="M24 128 H136"/><path class="mtv-star-pulse" d="M40 128 A40 40 0 0 1 120 128" opacity="0.35"/><line x1="80" y1="22" x2="80" y2="32"/><line x1="42" y1="40" x2="49" y2="47"/><line x1="118" y1="40" x2="111" y2="47"/>', cfg: { lArm: 'M72 78 L54 54', rArm: 'M88 78 L106 54' } },
    { id: 'idea_bulb', name: 'Idea Spark', caption: 'Everything just clicked.', prop: '<circle class="mtv-star-pulse" cx="80" cy="24" r="9" fill="var(--mtv-soft-fill)"/><path d="M76 33 H84 M78 36 H82"/>', cfg: { hx: 80, hy: 62, rArm: 'M88 82 L104 68', rArmCls: 'mtv-arm-wave' } },
    { id: 'debug_bug', name: 'Bug Detective', caption: 'Inspect, isolate, fix.', prop: '<circle class="mtv-prop-float" cx="114" cy="76" r="12"/><line x1="123" y1="85" x2="134" y2="96"/><circle cx="114" cy="76" r="4"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L102 78' } },
    { id: 'hug_laptop', name: 'Laptop Buddy', caption: 'One solid session at a time.', prop: '<path d="M24 132 H136"/><rect x="92" y="96" width="32" height="22" rx="3" fill="var(--mtv-soft-fill)"/><line x1="88" y1="120" x2="128" y2="120"/>', cfg: { hx: 60, hy: 58, rArm: 'M68 80 L90 104' } },
    { id: 'friendly_wave', name: 'Friendly Wave', caption: 'Glad you showed up today.', prop: '<path d="M30 132 H130"/>', cfg: { rArm: 'M88 78 Q108 62 114 48', rArmCls: 'mtv-arm-wave' } },
    { id: 'thumbs_up', name: 'Big Thumbs Up', caption: 'Solid work. Keep going.', prop: '<path d="M30 132 H130"/><path class="mtv-arm-pump" d="M108 76 V64 C108 60 113 60 113 66 V74 H122 V86 H108 Z"/>', cfg: { rArm: 'M88 80 L108 80' } },
    { id: 'rest_zzz', name: 'Productive Rest', caption: 'Sleep locks memory in place.', prop: '<path d="M26 126 H134"/><path class="mtv-prop-float" d="M108 42 H118 L108 52 H118 M122 30 H130 L122 38 H130"/>', cfg: { hx: 64, hy: 72, lArm: 'M56 94 L50 110', rArm: 'M72 94 L82 108' } },
    { id: 'pack_bag', name: 'Packed for IIT', caption: 'Prepared for the journey.', prop: '<path d="M26 132 H134"/><rect x="102" y="96" width="24" height="32" rx="5" fill="var(--mtv-soft-fill)"/><path d="M109 96 V90 H119 V96"/>', cfg: { hx: 68, hy: 58, rArm: 'M76 80 L102 104' } },
    { id: 'cross_bridge', name: 'Crossing the Bridge', caption: 'Every lecture bridges a gap.', prop: '<path d="M20 124 Q80 96 140 124"/><line x1="36" y1="118" x2="36" y2="136"/><line x1="124" y1="118" x2="124" y2="136"/>', cfg: { hx: 80, hy: 48, lLegCls: 'mtv-leg-walk', rLegCls: 'mtv-leg-walk-b' } },
    { id: 'summit_flag', name: 'Mountain Summit', caption: 'Higher view every week.', prop: '<path d="M20 134 L72 64 L106 106 L124 84 L144 134"/><line x1="72" y1="64" x2="72" y2="34"/><path class="mtv-flag" d="M72 34 L94 41 L72 48 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 48, hy: 62, hr: 12, torsoH: 20, lArm: 'M40 82 L30 74', rArm: 'M56 82 L70 72', lLeg: 'M44 98 L40 108', rLeg: 'M52 98 L58 102' } },
    { id: 'coffee_cheer', name: 'Coffee Cheer', caption: 'Fuelled and focused.', prop: '<path d="M26 132 H134"/><rect x="106" y="64" width="16" height="18" rx="3" fill="var(--mtv-soft-fill)"/><path class="mtv-steam" d="M111 58 Q109 52 113 46"/>', cfg: { rArm: 'M88 80 L106 72', rArmCls: 'mtv-arm-pump' } },
    { id: 'victory_lap', name: 'Victory Ribbon', caption: 'Breaking through another limit.', prop: '<path d="M24 132 H136"/><path class="mtv-prop-float" d="M36 92 Q80 84 124 92"/>', cfg: { lLegCls: 'mtv-leg-walk', rLegCls: 'mtv-leg-walk-b', lArm: 'M72 78 L54 66', rArm: 'M88 78 L106 66' } },
    { id: 'kite_fly', name: 'Flying a Kite', caption: 'Aiming high with steady control.', prop: '<path class="mtv-prop-float" d="M122 24 L136 38 L122 52 L108 38 Z" fill="var(--mtv-soft-fill)"/><path d="M88 78 Q106 62 116 45"/>', cfg: { hx: 66, hy: 60, rArm: 'M74 82 L88 78' } },
    { id: 'telescope', name: 'Stargazing Ahead', caption: 'Keep your eyes on the big target.', prop: '<path d="M24 132 H136"/><line x1="76" y1="74" x2="128" y2="42" stroke-width="4"/><line x1="102" y1="58" x2="96" y2="132"/><line x1="102" y1="58" x2="112" y2="132"/>', cfg: { hx: 58, hy: 60, rArm: 'M66 82 L84 70' } },
    { id: 'paint_canvas', name: 'Painting Progress', caption: 'Shaping your mastery daily.', prop: '<rect x="96" y="48" width="38" height="46" rx="3" fill="var(--mtv-soft-fill)"/><line x1="106" y1="94" x2="100" y2="132"/><line x1="124" y1="94" x2="130" y2="132"/>', cfg: { hx: 58, hy: 60, rArm: 'M66 82 L94 70', rArmCls: 'mtv-arm-wave' } },
    { id: 'juggle_stars', name: 'Juggling Stars', caption: 'Balancing life and study with grace.', prop: '<circle class="mtv-prop-float" cx="56" cy="34" r="4"/><circle class="mtv-star-pulse" cx="80" cy="24" r="5"/><circle class="mtv-prop-float" cx="104" cy="34" r="4"/>', cfg: { lArm: 'M72 78 L54 64', rArm: 'M88 78 L106 64', lArmCls: 'mtv-arm-wave', rArmCls: 'mtv-arm-wave-b' } },
    { id: 'umbrella_walk', name: 'Rain or Shine', caption: 'Showing up regardless of mood.', prop: '<path d="M62 42 A36 24 0 0 1 134 42 Z" fill="var(--mtv-soft-fill)"/><line x1="98" y1="42" x2="98" y2="80"/>', cfg: { hx: 68, hy: 60, hr: 13, lLegCls: 'mtv-leg-walk', rLegCls: 'mtv-leg-walk-b', rArm: 'M76 80 L98 76' } },
    { id: 'play_guitar', name: 'Study Groove', caption: 'Find your flow state.', prop: '<ellipse class="mtv-prop-float" cx="84" cy="92" rx="14" ry="9" fill="var(--surface, #111)"/><line x1="96" y1="87" x2="120" y2="72"/>', cfg: { lArm: 'M72 82 L82 92', rArm: 'M88 82 L102 82' } },
    { id: 'row_boat', name: 'Rowing Forward', caption: 'Steady strokes cross oceans.', prop: '<path d="M22 136 Q80 130 138 136"/>', fg: '<path class="mtv-char-bob" d="M34 112 H126 L114 130 H46 Z" fill="var(--surface, #111)"/>', cfg: { hx: 80, hy: 68, hr: 13, torsoH: 22, noLegs: true, rArm: 'M88 88 L106 110', lArm: 'M72 88 L54 110' } },
    { id: 'moon_flag', name: 'Moon Landing', caption: 'Small step, giant leap.', prop: '<path d="M22 132 Q80 116 138 132"/><line x1="116" y1="124" x2="116" y2="62"/><path class="mtv-flag" d="M116 62 L138 70 L116 78 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 68, hy: 58, rArm: 'M76 80 L114 78' } },
    { id: 'tightrope', name: 'Steady Balance', caption: 'Composure under pressure.', prop: '<line x1="20" y1="128" x2="140" y2="128"/>', cfg: { bodyCls: 'mtv-dance', lArm: 'M72 78 L42 74', rArm: 'M88 78 L118 74' } },
    { id: 'skip_rope', name: 'Energy Skip', caption: 'Keep your energy light.', prop: '<path class="mtv-prop-float" d="M46 86 Q80 144 114 86"/>', cfg: { bodyCls: 'mtv-jump', lArm: 'M72 80 L48 86', rArm: 'M88 80 L112 86' } },
    { id: 'paper_plane', name: 'Paper Plane', caption: 'Send doubt flying.', prop: '<path class="mtv-prop-float" d="M108 46 L142 32 L122 60 L118 50 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L106 54' } },
    { id: 'campfire', name: 'Warm Campfire', caption: 'Keep the inner fire steady.', prop: '<path d="M24 132 H136"/><path class="mtv-flame" d="M114 128 C104 116 112 104 116 96 C122 106 128 118 114 128 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 62, hy: 64, rArm: 'M70 86 L96 96' } },
    { id: 'hot_balloon', name: 'Rising Higher', caption: 'Lifting above yesterday.', prop: '<circle cx="80" cy="42" r="22" fill="var(--mtv-soft-fill)"/><line x1="64" y1="58" x2="68" y2="96"/><line x1="96" y1="58" x2="92" y2="96"/>', fg: '<rect x="66" y="96" width="28" height="18" rx="4" fill="var(--surface, #111)"/>', cfg: { bodyCls: 'mtv-char-bob', hx: 80, hy: 76, hr: 9, torsoH: 10, noLegs: true, lArm: 'M72 90 L68 96', rArm: 'M88 90 L92 96' } },
    { id: 'compass', name: 'True North', caption: 'Direction beats speed.', prop: '<circle class="mtv-star-pulse" cx="118" cy="76" r="14" fill="var(--mtv-soft-fill)"/><polygon points="118,66 122,76 118,86 114,76"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L102 76' } },
    { id: 'unlock_door', name: 'Key to Mastery', caption: 'Unlocking another door.', prop: '<rect x="104" y="54" width="32" height="78" rx="4" fill="var(--mtv-soft-fill)"/><circle cx="112" cy="94" r="2.5"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L98 92' } },
    { id: 'chess_move', name: 'Strategic Move', caption: 'Think two moves ahead.', prop: '<path d="M24 132 H136"/><path class="mtv-prop-float" d="M108 132 L110 106 L120 102 L124 114 L116 118 L122 132 Z" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L104 98' } },
    { id: 'snowglobe', name: 'Wonder Globe', caption: 'Keep curiosity alive.', prop: '<circle cx="116" cy="74" r="16" fill="var(--mtv-soft-fill)"/><rect x="104" y="90" width="24" height="8" rx="2"/><circle class="mtv-star-pulse" cx="112" cy="70" r="1.5"/><circle class="mtv-star-pulse" cx="122" cy="76" r="1.5"/>', cfg: { hx: 64, hy: 58, rArm: 'M72 80 L98 80' } },
    { id: 'lantern', name: 'Guiding Lantern', caption: 'Light for the next step.', prop: '<line x1="108" y1="68" x2="108" y2="82"/><rect class="mtv-star-pulse" x="100" y="82" width="16" height="22" rx="4" fill="var(--mtv-soft-fill)"/>', cfg: { hx: 68, hy: 58, rArm: 'M76 80 L108 68' } },
    { id: 'bow_applause', name: 'Take a Bow', caption: 'Well played today.', prop: '<path d="M28 132 H132"/><path class="mtv-star-pulse" d="M40 42 L42 48 L48 50 L42 52 L40 58 L38 52 L32 50 L38 48 Z"/><path class="mtv-star-pulse" d="M122 42 L124 48 L130 50 L124 52 L122 58 L120 52 L114 50 L120 48 Z"/>', cfg: { hx: 84, hy: 62, lArm: 'M72 82 L54 88', rArm: 'M88 82 L108 74' } }
  ];

  const ANIMATIONS = SCENES.map((s, idx) => ({
    id: idx,
    key: s.id,
    name: s.name,
    caption: s.caption,
    svg() {
      return wrapSvg(s.prop + charPose(s.cfg) + (s.fg || ''), `mtv-scene-${s.id}`);
    }
  }));

  function fisherYates(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function createBag(lastShown) {
    const ids = ANIMATIONS.map(a => a.id);
    const bag = fisherYates(ids);
    if (lastShown !== null && lastShown !== undefined && bag[0] === lastShown && bag.length > 1) {
      const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
      const tmp = bag[0];
      bag[0] = bag[swapIdx];
      bag[swapIdx] = tmp;
    }
    return { bag, position: 0, lastShown: lastShown !== undefined ? lastShown : null };
  }

  function readBagState() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(BAG_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.bag) && parsed.bag.length === ANIMATIONS.length) {
            return {
              bag: parsed.bag,
              position: Number(parsed.position) || 0,
              lastShown: parsed.lastShown != null ? parsed.lastShown : null
            };
          }
        }
      }
    } catch (_) {}
    return createBag(null);
  }

  function saveBagState(st) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(st));
      }
    } catch (_) {}
  }

  function drawNextAnimationId() {
    let st = readBagState();
    if (!Array.isArray(st.bag) || st.bag.length !== ANIMATIONS.length || st.position >= st.bag.length) {
      st = createBag(st.lastShown);
    }
    const animId = st.bag[st.position];
    st.position += 1;
    st.lastShown = animId;
    if (st.position >= st.bag.length) {
      st = createBag(st.lastShown);
    }
    saveBagState(st);
    return animId;
  }

  function getAnimationById(id) {
    const idx = Number(id);
    if (Number.isInteger(idx) && idx >= 0 && idx < ANIMATIONS.length) {
      return ANIMATIONS[idx];
    }
    return ANIMATIONS[0];
  }

  return {
    ANIMATIONS,
    getAnimationById,
    drawNextAnimationId,
    readBagState,
    saveBagState,
    createBag
  };
}));
