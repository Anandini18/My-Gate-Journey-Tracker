/**
 * js/letters/art.js - 24 original inline SVG scenes for "Letters from 2029"
 * Uses scoped CSS variables (--ltr-pri, --ltr-imp, --ltr-ink, --ltr-tint, --ltr-line).
 * Optional photo manifest slot: assets/notes/day-NNN.jpg.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.LettersArt = mod;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Optional user photo manifest (add day numbers here when assets/notes/day-NNN.jpg exists)
  const PHOTO_DAYS = {};

  function getSkyAccent(timeOfDay) {
    if (timeOfDay === 'night') {
      return '<circle cx="292" cy="28" r="10" fill="none" stroke="var(--letter-accent)" stroke-width="1.8"/><path d="M294 20a8 8 0 1 0 6 13 6.5 6.5 0 1 1-6-13z" fill="var(--ltr-tint)"/><circle cx="250" cy="24" r="1.6" fill="var(--ltr-pri)"/><circle cx="268" cy="40" r="1.2" fill="var(--letter-accent)"/><circle cx="318" cy="42" r="1.5" fill="var(--ltr-pri)"/>';
    }
    if (timeOfDay === 'evening') {
      return '<circle cx="290" cy="42" r="13" fill="var(--letter-accent)" opacity="0.22"/><circle cx="290" cy="42" r="9" fill="none" stroke="var(--letter-accent)" stroke-width="1.6"/><path d="M262 42h10M308 42h10" stroke="var(--letter-accent)" stroke-width="1.4" opacity="0.6"/>';
    }
    if (timeOfDay === 'afternoon') {
      return '<circle cx="288" cy="28" r="11" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.6"/><path d="M288 12v-3M288 47v-3M272 28h-3M307 28h-3" stroke="var(--ltr-pri)" stroke-width="1.4" stroke-linecap="round"/>';
    }
    return '<circle cx="286" cy="34" r="12" fill="var(--ltr-tint)" stroke="var(--letter-accent)" stroke-width="1.6"/><path d="M266 44h44" stroke="var(--ltr-line)" stroke-width="1.4" stroke-dasharray="3 4"/>';
  }

  const SCENES = {
    result_screen: () => `
      <!-- Soft dark wall tinted by unlock day's theme -->
      <rect x="0" y="0" width="340" height="190" fill="var(--letter-bg)"/>
      <!-- Dim evening window tinted by unlock day's theme -->
      <rect x="16" y="16" width="108" height="94" rx="2" fill="var(--letter-card)" stroke="var(--letter-line)" stroke-width="2.2"/>
      <rect x="20" y="20" width="100" height="86" fill="color-mix(in srgb, var(--ltr-pri) 22%, #17181d)"/>
      <rect x="20" y="20" width="100" height="46" fill="color-mix(in srgb, var(--ltr-pri) 14%, #13151a)"/>
      <circle cx="88" cy="40" r="8" fill="var(--letter-accent)" opacity="0.72"/>
      <circle cx="38" cy="34" r="1.1" fill="#e9e5dc" opacity="0.65"/>
      <circle cx="62" cy="29" r="0.9" fill="#e9e5dc" opacity="0.5"/>
      <circle cx="106" cy="52" r="1" fill="#e9e5dc" opacity="0.55"/>
      <path d="M20 84 Q48 70 76 82 T120 76 V106 H20 Z" fill="color-mix(in srgb, var(--ltr-pri) 10%, #111318)" opacity="0.9"/>
      <!-- Window mullions & sill -->
      <line x1="70" y1="16" x2="70" y2="110" stroke="var(--letter-line)" stroke-width="2.2"/>
      <line x1="16" y1="63" x2="124" y2="63" stroke="var(--letter-line)" stroke-width="2.2"/>
      <rect x="11" y="108" width="118" height="6" rx="1.5" fill="var(--letter-card)" stroke="var(--letter-line)" stroke-width="0.9"/>
      <!-- Soft window light spill -->
      <polygon points="16,114 124,114 148,144 38,144" fill="var(--letter-accent)" opacity="0.08"/>
      <!-- Desk lamp glow wash: soft gold lamp light -->
      <circle cx="286" cy="76" r="112" fill="var(--letter-gold, #cdb58a)" opacity="0.11"/>
      <circle cx="286" cy="76" r="64" fill="var(--letter-gold, #cdb58a)" opacity="0.15"/>
      <polygon points="266,78 308,78 332,162 190,162" fill="var(--letter-gold, #cdb58a)" opacity="0.13"/>
      <!-- Themed wooden desk surface -->
      <rect x="0" y="138" width="340" height="52" fill="color-mix(in srgb, var(--ltr-pri) 16%, #1d1e23)"/>
      <line x1="0" y1="138" x2="340" y2="138" stroke="var(--letter-line)" stroke-width="1.5"/>
      <!-- Soft shadows on desk -->
      <ellipse cx="168" cy="158" rx="76" ry="8" fill="#0d0e12" opacity="0.45"/>
      <ellipse cx="256" cy="156" rx="20" ry="4.5" fill="#0d0e12" opacity="0.42"/>
      <ellipse cx="64" cy="156" rx="34" ry="5.5" fill="#0d0e12" opacity="0.42"/>
      <!-- Stack of notebooks tinted by unlock day's theme -->
      <rect x="28" y="141" width="66" height="12" rx="2" fill="color-mix(in srgb, var(--ltr-pri) 32%, #1d1f25)" stroke="var(--letter-line)" stroke-width="1.1"/>
      <rect x="33" y="131" width="60" height="10" rx="2" fill="color-mix(in srgb, var(--ltr-pri) 14%, #c4c0b8)" stroke="var(--letter-line)" stroke-width="1"/>
      <rect x="37" y="122" width="52" height="9" rx="1.5" fill="color-mix(in srgb, var(--ltr-pri) 46%, #1d1f25)" stroke="var(--letter-line)" stroke-width="1"/>
      <line x1="42" y1="126.5" x2="84" y2="126.5" stroke="#e9e5dc" stroke-width="0.9" opacity="0.45"/>
      <!-- Pen on top notebook -->
      <line x1="43" y1="120" x2="86" y2="117" stroke="var(--letter-accent)" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Open Laptop (center) -->
      <rect x="108" y="55" width="122" height="83" rx="7" fill="#17181d" stroke="var(--letter-line)" stroke-width="1.8"/>
      <rect x="115" y="62" width="108" height="69" rx="3" fill="#e9e5dc"/>
      <rect x="115" y="62" width="108" height="11" rx="2" fill="color-mix(in srgb, var(--ltr-pri) 16%, #dad5ca)"/>
      <circle cx="123" cy="67.5" r="1.9" fill="var(--ltr-pri)" opacity="0.85"/>
      <circle cx="130" cy="67.5" r="1.9" fill="var(--ltr-pri)" opacity="0.55"/>
      <circle cx="137" cy="67.5" r="1.9" fill="var(--ltr-pri)" opacity="0.32"/>
      <text x="169" y="84" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.4" font-weight="700" letter-spacing="0.08em" fill="#4f4c46">GATE CS SCORECARD</text>
      <rect x="143" y="89" width="52" height="27" rx="5" fill="color-mix(in srgb, var(--ltr-pri) 14%, #e9e5dc)" stroke="var(--ltr-pri)" stroke-width="1.5"/>
      <text x="169" y="109" text-anchor="middle" font-family="Inter, sans-serif" font-size="18" font-weight="700" fill="#17181d">92</text>
      <line x1="134" y1="123" x2="204" y2="123" stroke="color-mix(in srgb, var(--ltr-pri) 22%, #c9c3b8)" stroke-width="1.5" stroke-linecap="round"/>
      <!-- Laptop keyboard base -->
      <polygon points="92,138 246,138 236,154 102,154" fill="color-mix(in srgb, var(--ltr-pri) 18%, #6d6f76)" stroke="var(--letter-line)" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="108,141 230,141 225,147 113,147" fill="#1e2026" opacity="0.65"/>
      <rect x="155" y="148.5" width="28" height="3.6" rx="1" fill="#2c2e36" opacity="0.7"/>
      <!-- Cup of chai on coaster (natural chai & white steam preserved) -->
      <ellipse cx="256" cy="151" rx="16" ry="4" fill="color-mix(in srgb, var(--ltr-pri) 14%, #3c3a37)" stroke="var(--letter-line)" stroke-width="0.9"/>
      <path d="M244 130 h24 v14 c0 5.5 -5 8.5 -12 8.5 s-12 -3 -12 -8.5 z" fill="#cfcac0" stroke="var(--letter-line)" stroke-width="1.2"/>
      <path d="M268 134 c7 0 7 9.5 0 9.5" fill="none" stroke="#9e9990" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="256" cy="130" rx="12" ry="2.8" fill="#824c28"/>
      <path class="ltr-chai-steam" d="M251 124 c-2 -5 2 -8 0 -13" fill="none" stroke="#f2eee6" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
      <path class="ltr-chai-steam s2" d="M259 123 c-2 -5 2 -9 0 -14" fill="none" stroke="#f2eee6" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
      <!-- Desk lamp tinted with soft gold bulb -->
      <ellipse cx="304" cy="148" rx="15" ry="4.5" fill="var(--letter-card)" stroke="var(--letter-line)" stroke-width="1.1"/>
      <path d="M304 146 L310 100 L292 66" fill="none" stroke="var(--letter-gold, #cdb58a)" opacity="0.72" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M272 78 L292 58 L302 64 L298 82 Z" fill="var(--letter-card)" stroke="var(--letter-line)" stroke-width="1.2" stroke-linejoin="round"/>
      <ellipse cx="285" cy="79" rx="13" ry="3.5" fill="var(--letter-gold, #cdb58a)" opacity="0.94"/>`,
    phone_call: () => `
      <rect x="116" y="28" width="68" height="114" rx="12" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="140" y1="38" x2="160" y2="38" stroke="var(--ltr-line)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="150" cy="74" r="16" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <path d="M142 74c2 6 10 10 16 10" stroke="var(--ltr-pri)" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="126" r="6" fill="var(--letter-accent)" opacity="0.85"/>
      <path d="M84 62c-10 14-10 34 0 48M70 54c-16 20-16 44 0 64M216 62c10 14 10 34 0 48M230 54c16 20 16 44 0 64" fill="none" stroke="var(--letter-accent)" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>`,
    packing: () => `
      <rect x="64" y="64" width="118" height="78" rx="8" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M104 64V50h38v14" fill="none" stroke="var(--ltr-pri)" stroke-width="2" stroke-linejoin="round"/>
      <line x1="64" y1="98" x2="182" y2="98" stroke="var(--ltr-pri)" stroke-width="1.6" stroke-dasharray="4 4"/>
      <rect x="196" y="88" width="52" height="54" rx="4" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="1.8"/>
      <path d="M206 102h32M206 112h26M206 122h28" stroke="var(--ltr-ink)" stroke-width="1.6" opacity="0.55" stroke-linecap="round"/>`,
    train: () => `
      <rect x="52" y="54" width="196" height="68" rx="14" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <rect x="70" y="68" width="38" height="24" rx="4" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.6"/>
      <rect x="122" y="68" width="38" height="24" rx="4" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.6"/>
      <rect x="174" y="68" width="38" height="24" rx="4" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.6"/>
      <circle cx="92" cy="126" r="8" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <circle cx="208" cy="126" r="8" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="20" y1="136" x2="280" y2="136" stroke="var(--letter-accent)" stroke-width="2"/>`,
    hostel: () => `
      <rect x="64" y="42" width="172" height="100" rx="6" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <rect x="86" y="60" width="28" height="24" rx="3" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.5"/>
      <rect x="136" y="60" width="28" height="24" rx="3" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.5"/>
      <rect x="186" y="60" width="28" height="24" rx="3" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.5"/>
      <rect x="136" y="102" width="28" height="40" rx="3" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="1.8"/>`,
    lake: () => `
      <path d="M26 98L84 52L134 86L184 44L246 98" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2" stroke-linejoin="round"/>
      <line x1="20" y1="100" x2="280" y2="100" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <path d="M44 114c18-5 36 5 54 0s36 5 54 0 36 5 54 0 36 5 54 0" fill="none" stroke="var(--letter-accent)" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M68 130c18-4 36 4 54 0s36 4 54 0 36 4 54 0" fill="none" stroke="var(--ltr-pri)" stroke-width="1.4" opacity="0.6" stroke-linecap="round"/>`,
    library: () => `
      <line x1="36" y1="138" x2="264" y2="138" stroke="var(--ltr-pri)" stroke-width="2"/>
      <rect x="58" y="66" width="22" height="72" rx="2" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.7"/>
      <rect x="84" y="54" width="24" height="84" rx="2" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="1.7"/>
      <rect x="112" y="72" width="20" height="66" rx="2" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.7"/>
      <rect x="166" y="102" width="76" height="36" rx="4" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <path d="M204 102V58l22-12" fill="none" stroke="var(--ltr-pri)" stroke-width="2" stroke-linecap="round"/>
      <path d="M218 42l18 10-12 10z" fill="var(--letter-accent)" opacity="0.35" stroke="var(--letter-accent)" stroke-width="1.5"/>`,
    rain: () => `
      <path d="M74 70a22 22 0 0 1 42-8 18 18 0 0 1 30 8h10a16 16 0 0 1 0 32H74a16 16 0 0 1 0-32z" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M88 112l-6 18M114 112l-6 18M140 112l-6 18M166 112l-6 18" stroke="var(--letter-accent)" stroke-width="2" stroke-linecap="round"/>
      <path d="M204 132c0-20 34-20 34 0" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <line x1="221" y1="117" x2="221" y2="144" stroke="var(--ltr-pri)" stroke-width="1.8"/>`,
    lab: () => `
      <rect x="58" y="48" width="90" height="62" rx="6" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M72 68h44M72 80h58M72 92h34" stroke="var(--letter-accent)" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M88 110l-8 16h46l-8-16" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <rect x="176" y="76" width="54" height="50" rx="6" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <circle cx="203" cy="101" r="12" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="1.8"/>`,
    interview_door: () => `
      <rect x="108" y="30" width="84" height="114" rx="4" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <rect x="120" y="42" width="60" height="92" rx="2" fill="var(--letter-card)" stroke="var(--ltr-line)" stroke-width="1.4"/>
      <circle cx="170" cy="92" r="4" fill="var(--letter-accent)"/>
      <line x1="56" y1="144" x2="244" y2="144" stroke="var(--ltr-pri)" stroke-width="2"/>`,
    offer_letter: () => `
      <rect x="86" y="30" width="128" height="112" rx="8" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M104 56h64M104 70h90M104 84h78M104 98h54" stroke="var(--ltr-ink)" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
      <circle cx="184" cy="112" r="15" fill="var(--ltr-tint)" stroke="var(--letter-accent)" stroke-width="2"/>
      <path d="M177 112l5 5 10-10" fill="none" stroke="var(--letter-accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    convocation: () => `
      <path d="M84 74L150 42L216 74L150 106Z" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2" stroke-linejoin="round"/>
      <path d="M108 86v26c0 14 84 14 84 0V86" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M216 74v40" stroke="var(--letter-accent)" stroke-width="2"/>
      <circle cx="216" cy="118" r="5" fill="var(--letter-accent)"/>`,
    office_desk: () => `
      <rect x="78" y="42" width="106" height="66" rx="6" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M94 64h46M94 76h70M94 88h32" stroke="var(--ltr-pri)" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
      <line x1="44" y1="126" x2="256" y2="126" stroke="var(--ltr-pri)" stroke-width="2"/>
      <rect x="202" y="96" width="26" height="30" rx="5" fill="var(--ltr-tint)" stroke="var(--letter-accent)" stroke-width="1.8"/>`,
    first_flight: () => `
      <path d="M54 96c40-26 112-30 176-26l14 8-16 8c-64 8-126 16-174 10z" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2" stroke-linejoin="round"/>
      <path d="M128 74l32-24 14 4-16 24" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M40 124h220" stroke="var(--ltr-line)" stroke-width="1.5" stroke-dasharray="6 6"/>`,
    house_keys: () => `
      <path d="M72 86L134 38L196 86V140H72Z" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2" stroke-linejoin="round"/>
      <rect x="118" y="98" width="32" height="42" rx="3" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <circle cx="224" cy="96" r="14" fill="none" stroke="var(--letter-accent)" stroke-width="2.2"/>
      <path d="M234 106l18 18M244 116l-6 6" stroke="var(--letter-accent)" stroke-width="2.2" stroke-linecap="round"/>`,
    mess_meal: () => `
      <path d="M76 92h148c0 30-26 48-74 48s-74-18-74-48z" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="60" y1="92" x2="240" y2="92" stroke="var(--ltr-pri)" stroke-width="2" stroke-linecap="round"/>
      <path d="M122 76c-6-10 6-16 0-26M150 74c-6-10 6-16 0-26M178 76c-6-10 6-16 0-26" fill="none" stroke="var(--letter-accent)" stroke-width="1.8" stroke-linecap="round"/>`,
    quiz_paper: () => `
      <rect x="92" y="28" width="116" height="118" rx="6" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M110 56h72M110 74h56M110 92h68M110 110h42" stroke="var(--ltr-ink)" stroke-width="1.7" opacity="0.55" stroke-linecap="round"/>
      <path d="M168 104l18 18M186 104l-18 18" stroke="var(--letter-accent)" stroke-width="2.4" stroke-linecap="round"/>`,
    ta_board: () => `
      <rect x="54" y="38" width="192" height="92" rx="6" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M80 72h54M80 90h84M176 62l34 38M210 62l-34 38" stroke="var(--ltr-pri)" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M84 130l-12 16M216 130l12 16" stroke="var(--letter-accent)" stroke-width="2" stroke-linecap="round"/>`,
    project_laptop: () => `
      <rect x="74" y="42" width="152" height="90" rx="8" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M98 78l18-16-18-16M126 94h34M176 62l16 32" fill="none" stroke="var(--letter-accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M46 132h208l-14 12H60z" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>`,
    stipend_gift: () => `
      <rect x="92" y="72" width="116" height="68" rx="6" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="150" y1="72" x2="150" y2="140" stroke="var(--letter-accent)" stroke-width="3"/>
      <line x1="92" y1="104" x2="208" y2="104" stroke="var(--letter-accent)" stroke-width="3"/>
      <path d="M150 72c-16-24-40-10-18 0M150 72c16-24 40-10 18 0" fill="none" stroke="var(--letter-accent)" stroke-width="2"/>`,
    thesis_desk: () => `
      <rect x="74" y="44" width="152" height="88" rx="4" fill="var(--letter-card)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="150" y1="44" x2="150" y2="132" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <path d="M90 68h44M90 82h38M90 96h42M166 68h44M166 82h40" stroke="var(--ltr-ink)" stroke-width="1.6" opacity="0.55" stroke-linecap="round"/>
      <circle cx="188" cy="108" r="10" fill="var(--ltr-tint)" stroke="var(--letter-accent)" stroke-width="1.8"/>`,
    mirror_self: () => `
      <ellipse cx="150" cy="86" rx="54" ry="60" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2.2"/>
      <ellipse cx="150" cy="86" rx="44" ry="50" fill="var(--letter-card)" stroke="var(--ltr-line)" stroke-width="1.2"/>
      <circle cx="150" cy="70" r="14" fill="none" stroke="var(--ltr-pri)" stroke-width="1.8"/>
      <path d="M124 114c4-18 48-18 52 0" fill="none" stroke="var(--letter-accent)" stroke-width="1.8" stroke-linecap="round"/>`,
    mentor_desk: () => `
      <circle cx="110" cy="64" r="14" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <path d="M84 112c2-20 50-20 52 0" fill="none" stroke="var(--ltr-pri)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="190" cy="72" r="12" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="2"/>
      <path d="M168 112c2-16 42-16 44 0" fill="none" stroke="var(--letter-accent)" stroke-width="2" stroke-linecap="round"/>
      <line x1="56" y1="126" x2="244" y2="126" stroke="var(--ltr-pri)" stroke-width="2"/>`,
    old_desk: () => `
      <rect x="64" y="96" width="172" height="12" rx="3" fill="var(--ltr-tint)" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="82" y1="108" x2="82" y2="144" stroke="var(--ltr-pri)" stroke-width="2"/>
      <line x1="218" y1="108" x2="218" y2="144" stroke="var(--ltr-pri)" stroke-width="2"/>
      <rect x="92" y="72" width="52" height="24" rx="2" fill="var(--letter-card)" stroke="var(--letter-accent)" stroke-width="1.8"/>
      <path d="M190 96V56l18-10" fill="none" stroke="var(--ltr-pri)" stroke-width="2" stroke-linecap="round"/>`
  };

  function getSceneNames() {
    return Object.keys(SCENES);
  }

  function renderStampArt(dayNum, placeLabel) {
    const place = String(placeLabel || 'AIR MAIL').toUpperCase().slice(0, 10);
    return `<svg viewBox="0 0 64 72" width="100%" height="100%" fill="none" aria-hidden="true">
      <rect x="0" y="0" width="64" height="72" fill="var(--letter-card)"/>
      <circle cx="44" cy="22" r="8.5" fill="var(--letter-gold, #cdb58a)" opacity="0.62"/>
      <path d="M4 52 L22 30 L34 44 L44 33 L60 52 Z" fill="var(--ltr-pri)" opacity="0.48"/>
      <path d="M4 56 L22 36 L34 49 L44 39 L60 56 V72 H4 Z" fill="var(--letter-bg)" opacity="0.96"/>
      <text x="32" y="13" text-anchor="middle" font-family="Inter, sans-serif" font-size="6.2" font-weight="700" letter-spacing="0.08em" fill="var(--letter-text)">${place}</text>
      <text x="32" y="66" text-anchor="middle" font-family="Inter, sans-serif" font-size="6" font-weight="600" letter-spacing="0.06em" fill="var(--letter-gold, #cdb58a)">KEEPSAKE</text>
    </svg>`;
  }

  function renderScene(sceneKey, dayNum, timeOfDay) {
    const padDay = String(dayNum || 1).padStart(3, '0');
    if (PHOTO_DAYS[padDay]) {
      return `<img class="ltr-scene-photo" src="assets/notes/day-${padDay}.jpg" alt="Memory from day ${dayNum}">`;
    }
    const fn = SCENES[sceneKey] || SCENES.result_screen;
    if (sceneKey === 'result_screen') {
      return `<svg class="ltr-scene-svg" viewBox="0 0 340 190" width="100%" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">${fn()}</svg>`;
    }
    const tod = timeOfDay || (['morning', 'afternoon', 'evening', 'night'][(parseInt(dayNum, 10) || 1) % 4]);
    return `<svg class="ltr-scene-svg" viewBox="0 0 340 162" width="100%" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      <rect x="0" y="0" width="340" height="162" fill="var(--ltr-tint)" opacity="0.55"/>
      ${getSkyAccent(tod)}
      ${fn()}
    </svg>`;
  }

  return {
    SCENES,
    PHOTO_DAYS,
    getSceneNames,
    renderScene,
    renderStampArt
  };
}));
