/**
 * scripts/validate_letters.js
 * Validates all 365 letters in js/letters/data/month-01.js ... month-12.js.
 * Checks: count=365, days 1..365 contiguous, unique titles/openings/closings,
 * word 3-gram similarity, word counts (180-260 normal, 450-600 long),
 * required fields, and scene art existence.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'js', 'letters', 'data');
const Art = require(path.join(ROOT, 'js', 'letters', 'art.js'));
const VALID_SCENES = new Set(Art.getSceneNames());

function wordsOf(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean);
}

function ngrams3(words) {
  const s = new Set();
  for (let i = 0; i <= words.length - 3; i++) {
    s.add(words[i] + ' ' + words[i + 1] + ' ' + words[i + 2]);
  }
  return s;
}

function jaccard(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  setA.forEach((x) => { if (setB.has(x)) inter++; });
  return inter / (setA.size + setB.size - inter);
}

// Load all month-*.js files
const allLetters = [];
for (let m = 1; m <= 12; m++) {
  const fname = `month-${String(m).padStart(2, '0')}.js`;
  const fpath = path.join(DATA_DIR, fname);
  if (!fs.existsSync(fpath)) {
    console.warn(`MISSING FILE: ${fname}`);
    continue;
  }
  const arr = require(fpath);
  if (Array.isArray(arr)) {
    arr.forEach((l) => allLetters.push(l));
  }
}

const errors = [];
const warnings = [];

console.log(`Loaded ${allLetters.length} letter(s) from month-01.js .. month-12.js`);
if (allLetters.length !== 365) {
  errors.push(`Expected exactly 365 letters, found ${allLetters.length}`);
}

const byDay = new Map();
const seenTitles = new Map();
const seenOpenings = new Map();
const seenClosings = new Map();
const bodyGrams = [];

const REQUIRED = ['day', 'chapter', 'title', 'scene', 'storyDate', 'from', 'caption', 'body', 'memory', 'action'];

const MILESTONE_DAYS = new Set([1, 26, 56, 181, 252, 280, 301, 350, 365]);
const seenSentences = new Map();

allLetters.forEach((l, idx) => {
  const tag = l && l.day ? `Day ${l.day}` : `Index ${idx}`;
  if (!l || typeof l !== 'object') { errors.push(`${tag}: not an object`); return; }

  REQUIRED.forEach((k) => {
    if (k === 'body') {
      if (!Array.isArray(l.body) || l.body.length === 0 || l.body.some((p) => !String(p || '').trim())) {
        errors.push(`${tag}: body must be a non-empty array of non-empty strings`);
      }
    } else if (l[k] === undefined || l[k] === null || String(l[k]).trim() === '') {
      errors.push(`${tag}: missing required field "${k}"`);
    }
  });

  if (byDay.has(l.day)) errors.push(`Duplicate day number: ${l.day}`);
  byDay.set(l.day, l);

  if (!VALID_SCENES.has(l.scene)) {
    errors.push(`${tag}: unknown scene "${l.scene}"`);
  }

  const titleKey = String(l.title || '').trim().toLowerCase();
  if (seenTitles.has(titleKey)) errors.push(`${tag}: duplicate title "${l.title}" (same as Day ${seenTitles.get(titleKey)})`);
  else seenTitles.set(titleKey, l.day);

  const fullBody = Array.isArray(l.body) ? l.body.join(' ') : '';
  const sentences = fullBody.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const opening = (sentences[0] || '').toLowerCase();
  const closing = (sentences[sentences.length - 1] || '').toLowerCase();

  if (opening && seenOpenings.has(opening)) {
    errors.push(`${tag}: duplicate opening line (same as Day ${seenOpenings.get(opening)})`);
  } else if (opening) seenOpenings.set(opening, l.day);

  if (closing && seenClosings.has(closing)) {
    errors.push(`${tag}: duplicate closing line (same as Day ${seenClosings.get(closing)})`);
  } else if (closing) seenClosings.set(closing, l.day);

  sentences.forEach((s) => {
    const key = s.toLowerCase().replace(/[^a-z0-9\s']/g, ' ').replace(/\s+/g, ' ').trim();
    const wcSent = key.split(' ').filter(Boolean).length;
    if (wcSent < 6) return; // skip very short greetings/replies like "Only two."
    if (seenSentences.has(key) && seenSentences.get(key) !== l.day) {
      warnings.push(`${tag}: repeated sentence (also Day ${seenSentences.get(key)}): "${s.slice(0, 60)}"`);
    } else {
      seenSentences.set(key, l.day);
    }
  });

  const wc = wordsOf(fullBody).length;
  const expectLong = Boolean(l.isLong) || l.day % 7 === 0 || MILESTONE_DAYS.has(l.day);
  if (expectLong) {
    if (wc < 900 || wc > 1100) warnings.push(`${tag} (long): ${wc} words (target 900-1100)`);
  } else {
    if (wc < 550 || wc > 700) warnings.push(`${tag} (normal): ${wc} words (target 550-700)`);
  }

  bodyGrams.push({ day: l.day, g: ngrams3(wordsOf(fullBody)) });
});

// Gap check 1..365
const missingDays = [];
for (let d = 1; d <= 365; d++) {
  if (!byDay.has(d)) missingDays.push(d);
}
if (missingDays.length) {
  errors.push(`Missing days (${missingDays.length}): ${missingDays.slice(0, 20).join(', ')}${missingDays.length > 20 ? '...' : ''}`);
}

// Pairwise 3-gram similarity check
let highSimCount = 0;
for (let i = 0; i < bodyGrams.length; i++) {
  for (let j = i + 1; j < bodyGrams.length; j++) {
    const sim = jaccard(bodyGrams[i].g, bodyGrams[j].g);
    if (sim > 0.25) {
      highSimCount++;
      if (highSimCount <= 10) {
        errors.push(`High similarity (${(sim * 100).toFixed(1)}%) between Day ${bodyGrams[i].day} and Day ${bodyGrams[j].day}`);
      }
    }
  }
}

console.log(`Errors: ${errors.length} | Warnings: ${warnings.length}`);
if (errors.length) {
  console.log('\nERRORS:');
  errors.slice(0, 30).forEach((e) => console.log('  -', e));
}
if (warnings.length) {
  console.log(`\nWARNINGS (showing first 15 of ${warnings.length}):`);
  warnings.slice(0, 15).forEach((w) => console.log('  -', w));
}

if (errors.length > 0) {
  process.exitCode = 1;
} else {
  console.log('\nPASS: All 365 letters passed structural, uniqueness, similarity, and scene checks!');
}
