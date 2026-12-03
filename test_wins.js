const winsModule = require('./js/wins.js');
const wins = winsModule.GATE_WINS;

console.log("--- VALIDATING 455 WINS SUITE ---");

// 1. Length === 455
console.log("Checking total wins length...");
if (wins.length !== 455) {
  throw new Error(`FAIL: Expected 455 wins, got ${wins.length}`);
}
console.log("PASS: Exactly 455 wins defined.");

// 2. Unique IDs
console.log("Checking unique IDs...");
const idSet = new Set();
wins.forEach(w => {
  if (!w.id || typeof w.id !== 'string') throw new Error(`Invalid win id: ${JSON.stringify(w.id)}`);
  if (idSet.has(w.id)) throw new Error(`Duplicate win id: ${w.id}`);
  idSet.add(w.id);
});
console.log("PASS: 100 unique IDs verified.");

// 3. Unique Titles
console.log("Checking unique Titles...");
const titleSet = new Set();
wins.forEach(w => {
  if (!w.title || typeof w.title !== 'string') throw new Error(`Invalid title in win ${w.id}`);
  if (titleSet.has(w.title)) throw new Error(`Duplicate title: ${w.title} in win ${w.id}`);
  titleSet.add(w.title);
});
console.log("PASS: 100 unique Titles verified.");

// 4. Every check is a function
console.log("Checking check and progress functions...");
wins.forEach(w => {
  if (typeof w.check !== 'function') throw new Error(`Win ${w.id} check is not a function`);
  if (typeof w.progress !== 'function') throw new Error(`Win ${w.id} progress is not a function`);
});
console.log("PASS: All checks and progress are functions.");

// 5. Every hint is under 60 chars and contains NO digits
console.log("Checking hint constraints (<= 60 chars and zero digits)...");
wins.forEach(w => {
  if (!w.hint || typeof w.hint !== 'string') throw new Error(`Win ${w.id} missing hint`);
  if (w.hint.length > 60) throw new Error(`Win ${w.id} hint too long (${w.hint.length}): "${w.hint}"`);
  if (/\d/.test(w.hint)) throw new Error(`Win ${w.id} hint contains digit: "${w.hint}"`);
});
console.log("PASS: All 100 hints are under 60 characters and contain zero digits.");

// 6. Tier counts match distribution
console.log("Checking tier distribution (157 common, 126 uncommon, 91 rare, 56 epic, 25 legendary)...");
const tierCounts = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 };
wins.forEach(w => {
  if (tierCounts[w.tier] === undefined) throw new Error(`Invalid tier: ${w.tier} in win ${w.id}`);
  tierCounts[w.tier]++;
});
console.log("Tier counts:", tierCounts);
if (tierCounts.common !== 157 || tierCounts.uncommon !== 126 || tierCounts.rare !== 91 || tierCounts.epic !== 56 || tierCounts.legendary !== 25) {
  throw new Error("FAIL: Tier counts distribution mismatch!");
}
console.log("PASS: Tier counts match expected distribution perfectly (157/126/91/56/25).");
winsModule.validateCatalogue();
console.log("PASS: validateCatalogue() passed.");

// 7. Check never throws on empty state object (brand-new user)
console.log("Testing brand-new empty state safety...");
const emptyStats = winsModule.getStats({}, new Date('2026-11-23T10:00:00'));
console.log("Empty stats derived successfully:", emptyStats.completedLectures, "lectures");
wins.forEach(w => {
  try {
    const res = w.check(emptyStats);
    if (typeof res !== 'boolean') throw new Error(`Check ${w.id} did not return boolean on empty stats`);
    const prog = w.progress(emptyStats);
    if (!prog || typeof prog.value !== 'number' || typeof prog.target !== 'number') {
      throw new Error(`Progress ${w.id} invalid structure`);
    }
  } catch (err) {
    throw new Error(`FAIL: Win ${w.id} check threw on brand-new empty state: ${err.message}`);
  }
});
console.log("PASS: Zero errors on brand-new empty state across all 100 check functions.");

// 8. Test evaluation function with simulated state
const simulatedState = {
  completed: ['1', '2', '3', '4', '5'],
  calendar_activity: { '2026-11-20': 2, '2026-11-21': 3 },
  mocks: [{ id: 'm1', date: '2026-11-21', name: 'Mock 1', score: 75, total: 100 }]
};
const newlyUnlocked = winsModule.evaluateWins(simulatedState, new Date('2026-11-23T10:00:00'));
console.log("Simulated evaluation unlocked wins count:", newlyUnlocked.length);
console.log("Sample unlocked IDs:", newlyUnlocked.slice(0, 5));
if (!newlyUnlocked.includes('lec_001') || !newlyUnlocked.includes('lec_005') || !newlyUnlocked.includes('mock_first')) {
  throw new Error("FAIL: Expected wins not unlocked in simulation!");
}
console.log("PASS: evaluateWins correctly evaluated simulated state.");

// 9. Test level calculation
const lvl0 = winsModule.getLevel(0);
const lvl400 = winsModule.getLevel(400);
const lvl19500 = winsModule.getLevel(19500);
console.log("Level 0 XP:", lvl0.level, lvl0.name);
console.log("Level 400 XP:", lvl400.level, lvl400.name, lvl400.percent + "%");
console.log("Level 19500 XP:", lvl19500.level, lvl19500.name);
if (lvl0.level !== 1 || lvl400.level !== 4 || lvl19500.level !== 25) {
  throw new Error("FAIL: Level calculation mismatch");
}
console.log("PASS: Level progression curves verified (25 levels).");

console.log("=== ALL 400 WINS VERIFICATION CHECKS PASSED (100%) ===");
