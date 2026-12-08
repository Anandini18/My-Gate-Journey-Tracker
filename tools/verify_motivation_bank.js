#!/usr/bin/env node
/**
 * tools/verify_motivation_bank.js - Validation log for MotivationBank (GEMINI.md Rule 2 spirit)
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const ctx = { window: {}, console };
vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'courses_data.js'), 'utf8'), ctx);
ctx.window.COURSE_DATA = ctx.COURSE_DATA || ctx.window.COURSE_DATA;
ctx.COURSE_DATA = ctx.window.COURSE_DATA;
vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'js/motivation_bank.js'), 'utf8'), ctx);

const bankApi = ctx.MotivationBank || ctx.window.MotivationBank;
const bank = bankApi.getBank();
const n = bank.n;

const seenTexts = new Set();
let duplicates = 0;
let consecutiveSameConcept = 0;
let minWords = Infinity;
let maxWords = 0;
let missingCount = 0;

for (let i = 0; i < bank.entries.length; i++) {
  const e = bank.entries[i];
  if (!e || !e.text || !e.concept) missingCount++;
  if (seenTexts.has(e.text)) duplicates++;
  seenTexts.add(e.text);
  if (i > 0 && bank.entries[i - 1].concept === e.concept) {
    consecutiveSameConcept++;
  }
  const wc = String(e.text || '').trim().split(/\s+/).length;
  if (wc < minWords) minWords = wc;
  if (wc > maxWords) maxWords = wc;
}

for (const b of bank.bonus) {
  if (!b || !b.text || !b.concept) missingCount++;
  if (seenTexts.has(b.text)) duplicates++;
  seenTexts.add(b.text);
}

console.log('=== Motivation Bank Verification Log ===');
console.log('Runtime lecture count (n):', n);
console.log('Expected bank.total (n + 50):', n + 50);
console.log('Actual bank.total:', bank.total);
console.log('Bonus entries:', bank.bonus.length);
console.log('Duplicates found:', duplicates);
console.log('Consecutive same-concept count:', consecutiveSameConcept);
console.log('Word count range (lecture entries):', minWords, 'to', maxWords, 'words');
console.log('Missing entries:', missingCount);

const ok = bank.total === n + 50 && bank.bonus.length === 50 && duplicates === 0 && consecutiveSameConcept === 0 && missingCount === 0;
console.log('Status:', ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);
