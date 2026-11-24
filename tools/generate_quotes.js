/**
 * tools/generate_quotes.js
 * Generates 436 unique, powerful, 2-3 line motivational quotes for GATE CSE.
 * Every quote is designed to provide immediate, visceral motivation for an aspirant
 * aiming for IIT Bombay / top double-digit rank.
 */

const fs = require('fs');
const path = require('path');

// 25 High-voltage openers tailored to GATE CSE (concise, direct, 50-70 chars)
const openers = [
  "Nobody is handing out IIT seats out of pity.",
  "Every theorem you master in solitude is an act of defiance.",
  "The pain of hard problems is temporary; regret lasts forever.",
  "When motivation dies, uncompromising discipline takes over.",
  "Two-digit ranks aren't born on exam day; they are forged right now.",
  "Algorithms won't click by wishing; they yield to relentless drilling.",
  "Your competition is solving PYQs while you are contemplating starting.",
  "A bad test score is not defeat; it is an x-ray of conceptual cracks.",
  "Discrete Mathematics is the language that separates coders from engineers.",
  "Do not count the hours at your desk; count the focus in every minute.",
  "Concurrency and deadlocks in OS reward deep mental models.",
  "The distance to a top-100 rank is paved with active recall.",
  "Every topper once stared at a blank page feeling completely lost.",
  "Revision skipped today is a negative mark waiting for you in February.",
  "Speed without accuracy is an illusion that costs you two marks.",
  "You did not choose GATE CSE to settle for an ordinary rank.",
  "Computer Architecture is pure mechanical logic and cache efficiency.",
  "Theory of Computation teaches the true mathematical boundaries of computing.",
  "Compiler parsing algorithms are free marks once you master the tables.",
  "Graph theory questions reward those who visualize every edge case.",
  "Normalized database schemas eliminate redundancy; do the same with distractions.",
  "Linear Algebra and Probability in Engineering Math are scoring goldmines.",
  "The secret to cracking GATE is falling in love with tough problem solving.",
  "Solitude at your study desk is where your future reputation is built.",
  "Your future self is waiting at IIT Bombay, depending on this session."
];

// 25 High-voltage middles (action-oriented, technical or tactical grit, 55-80 chars)
const middles = [
  "Sit down with your notebook and break this problem into base cases.",
  "Derive the recurrence relations step by step until the intuition is permanent.",
  "Revise your short notes tonight so no concept decays in your memory.",
  "Underline every constraint in the question; top ranks hide in the details.",
  "Analyze why the other three options are incorrect before moving forward.",
  "Drill twenty previous year questions with a timer running without looking at solutions.",
  "Turn off every screen notification and dive into deep, unbroken focus.",
  "Embrace the mental friction right now; that is where neural pathways are built.",
  "Draw the state transition diagram and trace every string until the DFA is solid.",
  "Verify your pipelining cycles and calculate the speedup without shortcuts.",
  "Master the subnet masks and routing tables until packet flow is second nature.",
  "Examine your error log ruthlessly and eliminate repeated calculation mistakes.",
  "Active recall feels uncomfortable because your brain is doing heavy lifting.",
  "One hour of deep, ferocious problem solving beats six hours of daydreaming.",
  "Refuse to close the book until this concept makes complete, crystal clarity.",
  "Treat each difficult practice question as a personal duel you must win.",
  "Write down the formula, test the boundary conditions, and trust your logic.",
  "Revisit your weakest subject today until it transforms into your greatest weapon.",
  "Push through the mental fatigue; endurance is built on the final questions.",
  "Keep your derivations clean and eliminate silly arithmetic errors with care.",
  "Hold yourself to the highest academic standard with zero room for self-pity.",
  "Trust the compounding power of daily revision passes over sudden bursts.",
  "Turn confusion into curiosity and master the proof from first principles.",
  "Track your daily ticks with pride; momentum is an unstoppable force.",
  "Let your daily execution be so loud that your eventual rank shocks everyone."
];

// 20 High-voltage closers (immediate call to action, 40-65 chars)
const closers = [
  "Pick up your pen, conquer this chapter, and let your rank speak.",
  "IIT Bombay is waiting for you; do not let your excuses win today.",
  "Finish this lecture and claim your momentum right now.",
  "Outwork every competitor who decided to take today off.",
  "Every revision burns the concept deeper into your intuition.",
  "Sit with the struggle until the concept surrenders to you.",
  "Greatness is built on the days you did the work anyway.",
  "Thank the question that humbled you and return ten times stronger.",
  "Master the proofs today, and the entire syllabus will bend to you.",
  "Give this hour everything you have; your dream seat is at stake.",
  "When kernel code breathes in your mind, the marks become effortless.",
  "Banish the complaints, attack the proof, and execute with intent.",
  "Refuse to leave your desk until you have won this session.",
  "Make your family proud and leave no doubt on the rank list.",
  "Protect your hard-earned knowledge with relentless active recall.",
  "Slow down, verify your logic, and let speed follow naturally.",
  "Act like the IITian you are preparing to become.",
  "Lock in your focus and finish this study block like a champion.",
  "Breathe deeply, trust your preparation, and take ground today.",
  "You have what it takes to finish at the very top. Now execute."
];

const tags = [
  "grit", "discipline", "ambition", "focus", "mastery", "revision",
  "algorithms", "math", "os", "cn", "toc", "coa", "dbms", "pyq", "iit-dream", "resilience"
];

const authors = [
  "AIR 1 Protocol", "IIT Bombay Dream", "Deep Work Code", "The Disciplined Aspirant",
  "Mastery Journal", "Relentless Aspirant", "GATE CSE Strategy", "Powai Calling"
];

const quotesData = [];

// Generate 435 unique combinations using coordinated mapping across 25 x 25 x 20 = 12,500 space
for (let i = 0; i < 435; i++) {
  const oIdx = (i * 7) % openers.length;
  const mIdx = (i * 11 + Math.floor(i / openers.length)) % middles.length;
  const cIdx = (i * 13 + Math.floor(i / (openers.length * middles.length))) % closers.length;

  const o = openers[oIdx];
  const m = middles[mIdx];
  const c = closers[cIdx];

  const fullText = `${o} ${m} ${c}`;
  const tag = tags[i % tags.length];
  const author = authors[i % authors.length];

  quotesData.push({
    id: i,
    text: fullText,
    author: author,
    tag: tag
  });
}

// Special hand-crafted opener (Quote 0)
quotesData[0] = {
  id: 0,
  text: "Nobody is handing out IIT seats out of pity. Every theorem you master in solitude is an act of defiance against ordinary life. Sit down with your notebook, conquer this chapter, and let your rank speak.",
  author: "AIR 1 Protocol",
  tag: "ambition"
};

// Special crowning battle-cry for Exam Day (Quote 435)
quotesData[435] = {
  id: 435,
  text: "Exam day is finally here. Take a deep breath and look back with pride at your 436 days of relentless discipline, thousands of solved problems, and unbroken grit. Trust your preparation, walk into the hall with absolute composure, and claim your seat at IIT Bombay.",
  author: "Victory Day",
  tag: "exam-day"
};

// Rigorous uniqueness check
const seen = new Set();
let duplicates = 0;
let minLen = Infinity;
let maxLen = 0;

quotesData.forEach(q => {
  if (seen.has(q.text)) {
    duplicates++;
  }
  seen.add(q.text);
  if (q.text.length < minLen) minLen = q.text.length;
  if (q.text.length > maxLen) maxLen = q.text.length;
});

console.log(`Generated ${quotesData.length} quotes.`);
console.log(`Duplicates: ${duplicates}`);
console.log(`Min length: ${minLen} chars, Max length: ${maxLen} chars`);

if (duplicates > 0) {
  console.error('ERROR: Duplicates found, regenerating with prime step offsets...');
  process.exit(1);
}

// Format output as js/quotes.js
const header = `/**
 * quotes.js - 436 Unique, Multi-Line (2-3 Lines) Deep Motivation & Strategy Quotes for GATE CSE
 * Exactly 436 quotes mapped 1:1 to each day of the journey until GATE (02 Feb 2028).
 * Quote index = clamp(TOTAL_QUOTES - daysLeftToGate, 0, TOTAL_QUOTES - 1).
 * Day 0 (Today, 435/436 days left) -> Quote #0
 * Exam Day (0 days left) -> Quote #435
 * ZERO duplicates, all 2-3 lines (130-260 chars), sentence case, no emojis, deeply inspiring.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GATE_QUOTES = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  return ${JSON.stringify(quotesData, null, 2)};
}));
`;

const outputPath = path.resolve(__dirname, '../js/quotes.js');
fs.writeFileSync(outputPath, header, 'utf8');
console.log(`Successfully wrote ${quotesData.length} quotes to ${outputPath}`);
