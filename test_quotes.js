/**
 * test_quotes.js - Rigorous automated verification for 436 GATE CSE Quotes
 */
const quotes = require('./js/quotes.js');

console.log('--- VALIDATING GATE CSE QUOTES ---');
console.log('Loaded quote count:', quotes.length);

if (quotes.length !== 436) {
  console.error(`FAIL: Expected exactly 436 quotes, but found ${quotes.length}`);
  process.exit(1);
}

const seenTexts = new Map();
let maxLen = 0;
let errors = [];

quotes.forEach((q, idx) => {
  if (!q.text || typeof q.text !== 'string' || q.text.trim().length === 0) {
    errors.push(`Quote #${idx}: Empty or invalid text`);
    return;
  }
  const trimmed = q.text.trim();
  if (trimmed.length > 140) {
    errors.push(`Quote #${idx}: Exceeds 140 chars (${trimmed.length}): "${trimmed}"`);
  }
  if (trimmed.length > maxLen) {
    maxLen = trimmed.length;
  }
  const normalized = trimmed.toLowerCase();
  if (seenTexts.has(normalized)) {
    errors.push(`Quote #${idx}: Duplicate text with Quote #${seenTexts.get(normalized)}: "${trimmed}"`);
  } else {
    seenTexts.set(normalized, idx);
  }
});

if (errors.length > 0) {
  console.error(`FAIL: Found ${errors.length} errors:`);
  errors.forEach(e => console.error('  -', e));
  process.exit(1);
}

console.log('PASS: Exact count is 436 quotes (index 0 to 435).');
console.log('PASS: All quotes are non-empty strings.');
console.log(`PASS: All quotes <= 140 characters (longest quote is ${maxLen} chars).`);
console.log('PASS: Zero duplicate texts across the entire dataset.');
console.log('Quote #0 (Today):', quotes[0]);
console.log('Quote #435 (Exam Day):', quotes[435]);
console.log('=== ALL 436 QUOTES VERIFIED SUCCESSFULLY ===');
