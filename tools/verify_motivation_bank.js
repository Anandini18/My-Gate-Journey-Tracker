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

const seenParas = new Set();
let duplicateParas = 0;
for (const e of bank.all) {
  for (const p of e.text.split(/\n\n+/).map(x => x.trim()).filter(Boolean)) {
    if (seenParas.has(p)) duplicateParas++;
    seenParas.add(p);
  }
}

console.log('=== Motivation Bank Verification Log ===');
console.log('Runtime lecture count (n):', n);
console.log('Expected bank.total (n + 100):', n + 100);
console.log('Actual bank.total:', bank.total);
console.log('Bonus entries:', bank.bonus.length);
console.log('Sources (books + interviews):', ctx.MotivationBank.BOOKS_AND_INTERVIEWS.length);
console.log('Duplicates found (full entries):', duplicates);
console.log('Duplicate paragraphs across all entries:', duplicateParas);
console.log('Consecutive same-concept count:', consecutiveSameConcept);
console.log('Word count range (lecture entries):', minWords, 'to', maxWords, 'words');
console.log('Missing entries:', missingCount);

const ok = bank.total === n + 100 && bank.bonus.length === 100 && duplicates === 0 && duplicateParas === 0 && consecutiveSameConcept === 0 && missingCount === 0;
console.log('Status:', ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);
