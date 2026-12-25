#!/usr/bin/env node
/**
 * tools/validate_cards.js
 * Validates all chunked motivation cards against word-count, uniqueness,
 * banned-phrase, placeholder, and accuracy rules.
 */
const fs = require('fs');
const path = require('path');

const CHUNKS_DIR = path.join(__dirname, 'cards_chunks');

const VALID_SITUATIONS = new Set([
  'Understood the lecture but blanked on the PYQ',
  'Forgot a subject finished two months ago',
  'Backlog piling up',
  'Low mock score',
  'Comparing yourself with others',
  'College or job leaving only tired hours',
  'Phone distraction or YouTube drift',
  'Silly mistakes, negative marking, NAT errors',
  'Spending too long on one question',
  'Skipping a subject out of fear',
  'Last weeks before the exam: revise or learn new?'
]);

const BANNED_PHRASES = [
  'one step at a time',
  'stay consistent',
  'trust the process',
  "you've got this",
  'you have got this',
  'holds up under exam pressure'
];

const OVERSTATED_WORDS = ['instantly', 'always', 'proven'];
const ALLOWED_PLACEHOLDERS = new Set(['{lectureName}', '{chapterName}', '{subject}']);

function countWordsInCard(card) {
  const fields = [
    card.source, card.author, card.ideaName, card.situation,
    card.idea, card.gateApply, card.seniorTalk, card.highlight,
    card.quote, ...(card.takeaways || []), card.tip
  ];
  const allText = fields.join(' ').replace(/==/g, '');
  return allText.trim().split(/\s+/).filter(Boolean).length;
}

function wc(str) {
  return String(str || '').replace(/==/g, '').trim().split(/\s+/).filter(Boolean).length;
}

function normalizeSentence(s) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

function loadAllCards() {
  if (!fs.existsSync(CHUNKS_DIR)) return [];
  const files = fs.readdirSync(CHUNKS_DIR).filter(f => f.endsWith('.json')).sort();
  const cards = [];
  for (const f of files) {
    const arr = JSON.parse(fs.readFileSync(path.join(CHUNKS_DIR, f), 'utf8'));
    arr.forEach(c => cards.push({ ...c, _file: f }));
  }
  return cards;
}

function validate() {
  const cards = loadAllCards();
  if (cards.length === 0) {
    console.error('No cards found in tools/cards_chunks');
    process.exit(1);
  }

  const errors = [];
  const seenIds = new Set();
  const seenSentences = new Map();
  const seenOpenings = new Map();
  const sourceCounts = new Map();

  for (const c of cards) {
    const prefix = `[${c._file} | ${c.id || 'NO_ID'}]`;
    const req = ['id', 'source', 'author', 'ideaName', 'situation', 'idea', 'gateApply', 'seniorTalk', 'highlight', 'quote', 'tip'];
    for (const k of req) {
      if (!c[k] || typeof c[k] !== 'string' || !c[k].trim()) {
        errors.push(`${prefix} Missing or empty field: ${k}`);
      }
    }
    if (typeof c.needsCheck !== 'boolean') errors.push(`${prefix} needsCheck must be boolean`);
    if (!Array.isArray(c.takeaways) || c.takeaways.length !== 2 || c.takeaways.some(t => !t || !t.trim())) {
      errors.push(`${prefix} takeaways must be an array of 2 non-empty strings`);
    }
    if (seenIds.has(c.id)) errors.push(`${prefix} Duplicate id`);
    seenIds.add(c.id);

    if (!VALID_SITUATIONS.has(c.situation)) {
      errors.push(`${prefix} Invalid situation: "${c.situation}"`);
    }

    sourceCounts.set(c.source, (sourceCounts.get(c.source) || 0) + 1);

    const totalW = countWordsInCard(c);
    if (totalW > 260) errors.push(`${prefix} Total words ${totalW} > 260`);
    if (totalW < 180) errors.push(`${prefix} Total words ${totalW} < 180`);

    const ideaW = wc(c.idea);
    const gateW = wc(c.gateApply);
    const senW = wc(c.seniorTalk);
    const hiW = wc(c.highlight);
    if (ideaW < 60 || ideaW > 90) errors.push(`${prefix} idea word count ${ideaW} outside 60-90`);
    if (gateW < 60 || gateW > 90) errors.push(`${prefix} gateApply word count ${gateW} outside 60-90`);
    if (senW < 30 || senW > 50) errors.push(`${prefix} seniorTalk word count ${senW} outside 30-50`);
    if (hiW > 18 || hiW < 3) errors.push(`${prefix} highlight word count ${hiW} outside 3-18`);

    if (!/^==.+==$/.test((c.highlight || '').trim())) {
      errors.push(`${prefix} highlight must be wrapped in ==...==`);
    }

    const bodyFields = [c.idea, c.gateApply, c.seniorTalk, ...(c.takeaways || []), c.tip];
    for (const bf of bodyFields) {
      if (String(bf || '').includes('==')) errors.push(`${prefix} == highlight only allowed in highlight field`);
    }

    const fullLower = [c.idea, c.gateApply, c.seniorTalk, c.highlight, c.quote, ...(c.takeaways || []), c.tip].join(' ').toLowerCase();
    for (const bp of BANNED_PHRASES) {
      if (fullLower.includes(bp)) errors.push(`${prefix} Banned phrase found: "${bp}"`);
    }
    for (const ow of OVERSTATED_WORDS) {
      if (new RegExp(`\\b${ow}\\b`, 'i').test(fullLower)) {
        errors.push(`${prefix} Overstated word found: "${ow}"`);
      }
    }
    if (/\bfebruary\b/i.test(fullLower)) {
      errors.push(`${prefix} Hardcoded "February" found`);
    }

    // Check placeholders
    const nonTip = [c.idea, c.gateApply, c.seniorTalk, c.highlight, c.quote, ...(c.takeaways || [])].join(' ');
    if (/\{[^}]+\}/.test(nonTip)) {
      errors.push(`${prefix} Placeholder found outside tip: ${nonTip.match(/\{[^}]+\}/)[0]}`);
    }
    const tipMatches = (c.tip || '').match(/\{[^}]+\}/g) || [];
    for (const m of tipMatches) {
      if (!ALLOWED_PLACEHOLDERS.has(m)) errors.push(`${prefix} Disallowed placeholder in tip: ${m}`);
    }

    // Check author/source not repeated in body
    const bodyText = [c.idea, c.gateApply, c.seniorTalk, c.highlight, ...(c.takeaways || []), c.tip].join(' ').toLowerCase();
    const cleanSource = (c.source || '').split('·')[0].trim().toLowerCase();
    if (cleanSource.length > 5 && bodyText.includes(cleanSource)) {
      errors.push(`${prefix} Source title "${cleanSource}" repeated in body`);
    }
    const authorParts = (c.author || '').split(/[,&]/).map(s => s.trim()).filter(s => s.length > 4);
    for (const ap of authorParts) {
      const lastWord = ap.split(/\s+/).pop().toLowerCase();
      if (lastWord.length > 4 && new RegExp(`\\b${lastWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(bodyText)) {
        errors.push(`${prefix} Author name "${lastWord}" repeated in body`);
      }
    }

    // Duplicate sentence check
    const sents = [c.idea, c.gateApply, c.seniorTalk].join(' ').split(/(?<=[.!?])\s+/);
    for (const s of sents) {
      const norm = normalizeSentence(s);
      if (norm.split(' ').length < 6) continue;
      if (seenSentences.has(norm)) {
        errors.push(`${prefix} Duplicate sentence with ${seenSentences.get(norm)}: "${s.slice(0, 60)}..."`);
      } else {
        seenSentences.set(norm, c.id);
      }
    }

    // Opening check (first 5 words of idea)
    const open5 = normalizeSentence(c.idea).split(' ').slice(0, 5).join(' ');
    if (seenOpenings.has(open5)) {
      errors.push(`${prefix} Repeated 5-word opening "${open5}" (same as ${seenOpenings.get(open5)})`);
    } else {
      seenOpenings.set(open5, c.id);
    }
  }

  console.log(`Validated ${cards.length} cards across ${sourceCounts.size} sources.`);
  const liveCount = cards.filter(c => !c.needsCheck).length;
  const hiddenCount = cards.filter(c => c.needsCheck).length;
  console.log(`Live: ${liveCount} | Hidden (needsCheck): ${hiddenCount}`);

  if (errors.length > 0) {
    console.error(`\nFound ${errors.length} validation error(s):`);
    errors.slice(0, 40).forEach(e => console.error('  -', e));
    if (errors.length > 40) console.error(`  ... and ${errors.length - 40} more`);
    process.exit(1);
  }
  console.log('ALL VALIDATION CHECKS PASSED (0 errors)!');
}

validate();
